#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Nanoka Agent crawler (read-only).
- Discovers character IDs from the public /character index; never guesses an ID range.
- Captures page HTML, visible text, JSON responses, and extraction diagnostics.
- Keeps distinct stat concepts distinct; never aliases Decibel/Laceration/Energy Regen.
- Ambiguous/missing values remain blank and are marked for review.
Requires: pip install playwright ; playwright install chromium
"""
from __future__ import annotations

import argparse
import asyncio
import csv
import hashlib
import json
import re
from datetime import datetime, timezone
from pathlib import Path

from playwright.async_api import async_playwright

BASE = "https://zzz.nanoka.cc"
INDEX_URL = f"{BASE}/character"
OUT = Path("nanoka_crawl_output")

ID_RE = re.compile(r"^/character/(\d+)/?$")

from nanoka_text_parser import (
    FIELDS,
    NUMERIC,
    extract_header_summary,
    norm,
    norm_value,
    parse_body_panel,
    parse_number,
)


async def visible_text(locator) -> str:
    try:
        if await locator.count():
            return norm(await locator.first.inner_text(timeout=1500))
    except Exception:
        pass
    return ""


async def extract_field(page, field: str, labels: list[str]):
    """
    Find exact visible label nodes, then inspect their nearest compact containers.
    Accept only a unique candidate value. Preserve ambiguity instead of taking
    the last number in an arbitrary ancestor.
    """
    candidates = []
    evidence = []
    for label in labels:
        nodes = page.get_by_text(label, exact=True)
        try:
            count = min(await nodes.count(), 20)
        except Exception:
            count = 0
        for i in range(count):
            node = nodes.nth(i)
            try:
                if not await node.is_visible():
                    continue
                # Walk a small number of ancestors. Compact containers are most
                # likely to represent a stat row; oversized panels are rejected.
                for level in range(1, 5):
                    box = node
                    for _ in range(level):
                        box = box.locator("xpath=..")
                    raw = await visible_text(box)
                    if not raw or len(raw) > 180 or label not in raw:
                        continue
                    remainder = norm(raw.replace(label, "", 1))
                    values = parse_number(remainder) if field in NUMERIC else []
                    if field in NUMERIC:
                        if len(values) == 1:
                            candidates.append(values[0])
                            evidence.append({"label": label, "container": raw, "value": values[0]})
                    else:
                        if remainder and len(remainder) <= 60 and not parse_number(remainder):
                            candidates.append(remainder)
                            evidence.append({"label": label, "container": raw, "value": remainder})
            except Exception:
                continue
    unique = sorted(set(candidates))
    if len(unique) == 1:
        return unique[0], {"status": "ok", "candidates": unique, "evidence": evidence[:8]}
    if len(unique) > 1:
        return "", {"status": "ambiguous", "candidates": unique, "evidence": evidence[:12]}
    return "", {"status": "missing", "candidates": [], "evidence": evidence[:8]}


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--limit", type=int, default=0, help="0 = all IDs discovered from the index")
    ap.add_argument("--concurrency", type=int, default=3)
    ap.add_argument("--locale", default="en-US")
    args = ap.parse_args()

    OUT.mkdir(parents=True, exist_ok=True)
    run_stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    semaphore = asyncio.Semaphore(max(1, args.concurrency))
    network_records = []
    failures = []

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(locale=args.locale)
        index = await context.new_page()
        await index.goto(INDEX_URL, wait_until="domcontentloaded", timeout=45000)
        await index.wait_for_timeout(2500)

        index_html = await index.content()
        (OUT / f"character-index-{run_stamp}.html").write_text(index_html, encoding="utf-8")
        hrefs = await index.locator('a[href^="/character/"]').evaluate_all(
            "(els) => els.map(a => a.getAttribute('href'))"
        )
        ids = sorted({int(m.group(1)) for h in hrefs if (m := ID_RE.match(h or ""))})
        if not ids:
            raise RuntimeError("No /character/{numeric_id} links discovered on the character index; refusing to guess IDs.")
        if args.limit:
            ids = ids[:args.limit]

        async def crawl(char_id: int):
            async with semaphore:
                page = await context.new_page()
                page_json = []

                async def capture(response):
                    try:
                        ctype = response.headers.get("content-type", "")
                        if "json" in ctype.lower():
                            body = await response.text()
                            if len(body) <= 5_000_000:
                                page_json.append({
                                    "url": response.url,
                                    "status": response.status,
                                    "content_type": ctype,
                                    "body": body,
                                })
                    except Exception:
                        pass

                page.on("response", capture)
                url = f"{BASE}/character/{char_id}"
                result = {"ID": char_id, "URL": url, "crawl_status": "failed"}
                try:
                    response = await page.goto(url, wait_until="domcontentloaded", timeout=45000)
                    await page.wait_for_timeout(1800)
                    title = await page.title()
                    name = await visible_text(page.locator("h1"))
                    body_text = await visible_text(page.locator("body"))
                    html = await page.content()
                    result.update({
                        "Agent": name,
                        "page_title": title,
                        "http_status": response.status if response else None,
                        "crawl_status": "ok" if response and response.ok and name else "review",
                        "html_sha256": hashlib.sha256(html.encode("utf-8")).hexdigest(),
                        "captured_at_utc": datetime.now(timezone.utc).isoformat(),
                    })
                    (OUT / f"agent-{char_id}.html").write_text(html, encoding="utf-8")
                    (OUT / f"agent-{char_id}.txt").write_text(body_text, encoding="utf-8")
                    for field, labels in FIELDS.items():
                        value, diag = await extract_field(page, field, labels)
                        result[field] = value
                        result[f"_status_{field}"] = diag["status"]
                        result[f"_evidence_{field}"] = diag

                    # Cross-check the DOM extractor against the page's compact
                    # top-level text panel. Missing DOM values can be recovered;
                    # disagreements are marked ambiguous rather than silently accepted.
                    body_panel = parse_body_panel(body_text)
                    header_summary = extract_header_summary(body_text)
                    for field_name in FIELDS:
                        fallback = None
                        if field_name in header_summary:
                            fallback = {
                                "value": header_summary[field_name],
                                "status": "ok",
                                "evidence": {
                                    "method": "header_summary",
                                    "raw": header_summary["raw"],
                                },
                            }
                        elif field_name in body_panel:
                            fallback = body_panel[field_name]
                        if not fallback or fallback["status"] != "ok":
                            if fallback and fallback["status"] == "ambiguous":
                                result[f"_status_{field_name}"] = "ambiguous"
                                result[f"_evidence_{field_name}"] = {
                                    "status": "ambiguous",
                                    "dom_evidence": result.get(f"_evidence_{field_name}", {}),
                                    "body_text_evidence": fallback["evidence"],
                                }
                            continue
                        dom_value = result.get(field_name, "")
                        if not dom_value:
                            result[field_name] = fallback["value"]
                            result[f"_status_{field_name}"] = "ok"
                            result[f"_evidence_{field_name}"] = {
                                "status": "ok",
                                **fallback["evidence"],
                            }
                        elif norm_value(dom_value) == norm_value(fallback["value"]):
                            evidence = result.get(f"_evidence_{field_name}", {})
                            evidence["body_text_crosscheck"] = fallback["evidence"]
                            result[f"_evidence_{field_name}"] = evidence
                        else:
                            result[field_name] = ""
                            result[f"_status_{field_name}"] = "ambiguous"
                            result[f"_evidence_{field_name}"] = {
                                "status": "ambiguous",
                                "method": "dom_body_text_disagreement",
                                "dom_value": dom_value,
                                "body_text_value": fallback["value"],
                                "dom_evidence": result.get(f"_evidence_{field_name}", {}),
                                "body_text_evidence": fallback["evidence"],
                            }

                    # Persist per-field extraction evidence; CSV intentionally
                    # contains compact values/status only and is not the audit record.
                    extraction_details = {
                        "ID": char_id,
                        "Agent": result.get("Agent", ""),
                        "URL": url,
                        "captured_at_utc": result.get("captured_at_utc"),
                        "fields": {
                            field_name: {
                                "value": result.get(field_name, ""),
                                "status": result.get(f"_status_{field_name}", "missing"),
                                "evidence": result.get(f"_evidence_{field_name}", {}),
                            }
                            for field_name in FIELDS
                        },
                    }
                    (OUT / f"agent-{char_id}-extraction.json").write_text(
                        json.dumps(extraction_details, ensure_ascii=False, indent=2),
                        encoding="utf-8",
                    )

                    result["_json_responses"] = [x["url"] for x in page_json]
                    (OUT / f"agent-{char_id}-responses.json").write_text(
                        json.dumps(page_json, ensure_ascii=False, indent=2), encoding="utf-8"
                    )
                    if not name:
                        failures.append({"ID": char_id, "URL": url, "error": "Missing h1/name"})
                except Exception as exc:
                    result["error"] = f"{type(exc).__name__}: {exc}"
                    failures.append({"ID": char_id, "URL": url, "error": result["error"]})
                finally:
                    await page.close()
                print(f"[{result['crawl_status']}] {char_id} {result.get('Agent','')} ")
                return result

        rows = await asyncio.gather(*(crawl(cid) for cid in ids))
        await browser.close()

    # CSV keeps extraction status columns so blank values are never mistaken
    # for verified zeroes. Detailed evidence remains in JSON sidecars.
    fields = ["ID", "Agent", "URL", "page_title", "http_status", "crawl_status",
              "Rank Evaluation", "HP", "ATK", "DEF", "Impact", "CRIT Rate",
              "CRIT DMG", "PEN Ratio", "PEN", "Anomaly Mastery",
              "Anomaly Proficiency", "Energy Regen", "Decibel Regen",
              "Sharpness Regen", "Laceration DMG", "Specialty", "Attribute",
              "Damage Type", "html_sha256", "captured_at_utc"]
    status_fields = [f"_status_{k}" for k in FIELDS]
    with (OUT / "agents.csv").open("w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=fields + status_fields, extrasaction="ignore")
        writer.writeheader()
        for row in rows:
            writer.writerow(row)
    (OUT / "run-manifest.json").write_text(json.dumps({
        "source": BASE, "index_url": INDEX_URL, "run_stamp": run_stamp,
        "discovered_ids": ids, "discovered_count": len(ids),
        "successful_pages": sum(r.get("crawl_status") == "ok" for r in rows),
        "review_pages": sum(r.get("crawl_status") == "review" for r in rows),
        "failed_pages": sum(r.get("crawl_status") == "failed" for r in rows),
        "failures": failures,
        "note": "No guessed IDs; empty values are not treated as zero; inspect evidence JSON before accepting data."
    }, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Done: {len(rows)} discovered character pages. Output: {OUT.resolve()}")


if __name__ == "__main__":
    asyncio.run(main())
