#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Compare a live Nanoka crawler run against the archived TXT-derived candidate."""
from __future__ import annotations

import argparse
import csv
import json
import re
from datetime import datetime, timezone
from pathlib import Path


FIELDS = [
    "Rank Evaluation", "Specialty", "Attribute", "Damage Type",
    "HP", "ATK", "DEF", "Impact", "CRIT Rate", "CRIT DMG",
    "Laceration DMG", "Anomaly Mastery", "Anomaly Proficiency",
    "PEN Ratio", "PEN", "Energy Regen", "Decibel Regen", "Sharpness Regen",
]


def read_csv(path: Path) -> dict[str, dict]:
    with path.open("r", encoding="utf-8-sig", newline="") as stream:
        return {str(row.get("ID", "")): row for row in csv.DictReader(stream)}


def normalize(value: str) -> str:
    return re.sub(r"\s+", "", (value or "").replace(",", "")).casefold()


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--live-dir", required=True)
    ap.add_argument("--candidate-csv", required=True)
    ap.add_argument("--report-json", required=True)
    ap.add_argument("--report-md", required=True)
    args = ap.parse_args()

    live_dir = Path(args.live_dir)
    candidate_path = Path(args.candidate_csv)
    report_json = Path(args.report_json)
    report_md = Path(args.report_md)
    report_json.parent.mkdir(parents=True, exist_ok=True)
    report_md.parent.mkdir(parents=True, exist_ok=True)

    result = {
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "status": "blocked",
        "live_dir": str(live_dir),
        "candidate_csv": str(candidate_path),
        "manifest": {},
        "live_rows": 0,
        "candidate_rows": 0,
        "field_comparisons": {},
        "missing_live_rows": [],
        "extra_live_rows": [],
        "ambiguous_live": [],
        "errors": [],
    }

    manifest_path = live_dir / "run-manifest.json"
    live_csv_path = live_dir / "agents.csv"
    if not manifest_path.exists():
        result["errors"].append("Live crawler manifest not found.")
    else:
        try:
            result["manifest"] = json.loads(manifest_path.read_text(encoding="utf-8"))
        except Exception as exc:
            result["errors"].append(f"Manifest parse failed: {type(exc).__name__}: {exc}")
    if not live_csv_path.exists():
        result["errors"].append("Live crawler agents.csv not found.")
    if not candidate_path.exists():
        result["errors"].append("Archived candidate CSV not found.")

    if live_csv_path.exists() and candidate_path.exists():
        live = read_csv(live_csv_path)
        candidate = read_csv(candidate_path)
        result["live_rows"] = len(live)
        result["candidate_rows"] = len(candidate)
        live_ids, candidate_ids = set(live), set(candidate)
        result["missing_live_rows"] = sorted(candidate_ids - live_ids)
        result["extra_live_rows"] = sorted(live_ids - candidate_ids)
        for field in FIELDS:
            summary = {
                "matched": 0,
                "mismatch": [],
                "candidate_value_live_blank": [],
                "candidate_blank_live_value": [],
                "ambiguous_live": [],
            }
            for char_id in sorted(live_ids & candidate_ids, key=lambda x: int(x) if x.isdigit() else x):
                old = candidate[char_id].get(field, "")
                new = live[char_id].get(field, "")
                status = live[char_id].get(f"_status_{field}", "")
                who = {"ID": char_id, "Agent": live[char_id].get("Agent", "")}
                if status == "ambiguous":
                    summary["ambiguous_live"].append({**who, "live": new})
                    result["ambiguous_live"].append({**who, "field": field, "live": new})
                elif old and new:
                    if normalize(old) == normalize(new):
                        summary["matched"] += 1
                    else:
                        summary["mismatch"].append({**who, "candidate": old, "live": new})
                elif old and not new:
                    summary["candidate_value_live_blank"].append({**who, "candidate": old, "live_status": status})
                elif not old and new:
                    summary["candidate_blank_live_value"].append({**who, "live": new})
            result["field_comparisons"][field] = summary

        manifest = result["manifest"]
        all_pages_ok = (
            manifest.get("discovered_count") == len(candidate)
            and manifest.get("successful_pages") == len(candidate)
            and manifest.get("review_pages") == 0
            and manifest.get("failed_pages") == 0
        )
        no_field_issues = all(
            not item["mismatch"]
            and not item["candidate_value_live_blank"]
            and not item["candidate_blank_live_value"]
            and not item["ambiguous_live"]
            for item in result["field_comparisons"].values()
        )
        result["status"] = "pass" if (
            all_pages_ok and no_field_issues
            and not result["missing_live_rows"] and not result["extra_live_rows"]
        ) else "partial"

    report_json.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    lines = [
        "# Nanoka live crawler validation",
        "",
        f"- Status: **{result['status']}**",
        f"- Live rows: {result['live_rows']}",
        f"- Candidate rows: {result['candidate_rows']}",
        f"- Successful pages: {result['manifest'].get('successful_pages', 'n/a')}",
        f"- Review pages: {result['manifest'].get('review_pages', 'n/a')}",
        f"- Failed pages: {result['manifest'].get('failed_pages', 'n/a')}",
        f"- Missing live IDs: {len(result['missing_live_rows'])}",
        f"- Extra live IDs: {len(result['extra_live_rows'])}",
        f"- Ambiguous fields: {len(result['ambiguous_live'])}",
        "",
        "## Field comparisons",
        "",
    ]
    for field, item in result["field_comparisons"].items():
        lines.append(
            f"- {field}: matched {item['matched']}, mismatches {len(item['mismatch'])}, "
            f"candidate-only {len(item['candidate_value_live_blank'])}, "
            f"live-only {len(item['candidate_blank_live_value'])}, "
            f"ambiguous {len(item['ambiguous_live'])}"
        )
    lines += ["", "## Errors", ""]
    lines.extend([f"- {error}" for error in result["errors"]] or ["- None"])
    report_md.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(json.dumps({
        "status": result["status"],
        "live_rows": result["live_rows"],
        "candidate_rows": result["candidate_rows"],
        "errors": result["errors"],
        "report_json": str(report_json),
    }, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
