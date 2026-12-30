#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Read-only inventory and CSV anomaly scan for the uploaded Nanoka RAR."""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import re
import subprocess
import tempfile
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path, PurePosixPath


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def safe_archive_listing(names: list[str]) -> list[str]:
    unsafe = []
    for name in names:
        p = PurePosixPath(name)
        if p.is_absolute() or ".." in p.parts:
            unsafe.append(name)
    return unsafe


PANEL_LABELS = [
    "Rank Evaluation", "Specialty", "HP", "ATK", "DEF", "Impact",
    "CRIT Rate", "CRIT DMG", "Laceration DMG", "Anomaly Mastery",
    "Anomaly Proficiency", "PEN Ratio", "PEN", "Energy Regen",
    "Decibel Regen", "Sharpness Regen",
]
PANEL_LABEL_RE = "|".join(re.escape(label) for label in sorted(PANEL_LABELS, key=len, reverse=True))
DAMAGE_TYPES = ["Slash / Strike", "Slash/Strike", "Slash", "Strike", "Pierce"]


def parse_text_panel(text: str) -> dict:
    start = text.find("Rank Evaluation")
    if start < 0:
        return {}
    end = text.find("Promotion Materials", start)
    panel = text[start:end] if end >= 0 else text[start:start + 1200]
    parsed = {}
    for label in PANEL_LABELS:
        if label == "PEN":
            label_expr = r"PEN(?!\s+Ratio)"
        else:
            label_expr = re.escape(label)
        pattern = re.compile(
            rf"(?<!\w){label_expr}(?!\w)\s+(.+?)(?=\s+(?:{PANEL_LABEL_RE})(?!\w)\s+|$)",
            re.IGNORECASE,
        )
        match = pattern.search(panel)
        if match:
            parsed[label] = match.group(1).strip()
    return parsed


def parse_header_traits(text: str) -> dict:
    prefix = text.split("Faction:", 1)[0]
    parts = prefix.split("•")
    if len(parts) < 3:
        return {}
    specialty = re.sub(r"^\s*\d+(?:\.\d+)?%\s*", "", parts[0]).strip()
    attribute = parts[1].strip()
    damage_raw = parts[2].strip()
    damage = next(
        (item for item in DAMAGE_TYPES if damage_raw.lower().startswith(item.lower())),
        "",
    )
    if not specialty or not attribute or not damage:
        return {}
    return {
        "Specialty": specialty.title(),
        "Attribute": attribute.title(),
        "Damage Type": damage.title(),
    }


def norm_value(value: str) -> str:
    return re.sub(r"\s+", "", (value or "").replace(",", "")).casefold()


def scan_csv(path: Path, display_path: str) -> dict:
    with path.open("r", encoding="utf-8-sig", newline="") as stream:
        reader = csv.DictReader(stream)
        rows = list(reader)
        columns = reader.fieldnames or []
    result = {
        "path": display_path,
        "row_count": len(rows),
        "columns": columns,
        "blank_counts": {
            col: sum(1 for row in rows if not (row.get(col) or "").strip())
            for col in columns
        },
        "hp_equals_atk": [],
        "hp_equals_def": [],
        "rank_blank": 0,
    }
    for row in rows:
        hp = (row.get("HP") or "").replace(",", "").strip()
        atk = (row.get("ATK") or "").replace(",", "").strip()
        defense = (row.get("DEF") or "").replace(",", "").strip()
        who = {"ID": row.get("ID", ""), "Agent": row.get("Agent", "")}
        if hp and atk and hp == atk:
            result["hp_equals_atk"].append({**who, "value": hp})
        if hp and defense and hp == defense:
            result["hp_equals_def"].append({**who, "value": hp})
        if not (row.get("Rank") or row.get("Rank Evaluation") or "").strip():
            result["rank_blank"] += 1
    result["energy_regen_values"] = dict(Counter(
        (row.get("Energy Regen") or "").strip() for row in rows
    ))
    return result


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--archive", required=True)
    parser.add_argument("--report-json", required=True)
    parser.add_argument("--report-md", required=True)
    parser.add_argument("--report-csv", required=True)
    args = parser.parse_args()

    archive = Path(args.archive)
    report_json = Path(args.report_json)
    report_md = Path(args.report_md)
    report_csv = Path(args.report_csv)
    report_json.parent.mkdir(parents=True, exist_ok=True)
    report_md.parent.mkdir(parents=True, exist_ok=True)
    report_csv.parent.mkdir(parents=True, exist_ok=True)

    result = {
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "archive": str(archive),
        "status": "error",
        "errors": [],
        "archive_bytes": archive.stat().st_size if archive.exists() else None,
        "archive_sha256": sha256_file(archive) if archive.exists() else None,
        "file_count": 0,
        "total_uncompressed_bytes": 0,
        "extension_counts": {},
        "files": [],
        "manifests": [],
        "csv_scans": [],
        "text_samples": [],
        "text_panels": [],
        "csv_comparisons": [],
    }

    if not archive.exists():
        result["errors"].append("Archive file not found.")
    else:
        listing = subprocess.run(
            ["bsdtar", "-tf", str(archive)],
            capture_output=True, text=True, check=False,
        )
        if listing.returncode != 0:
            result["errors"].append(
                "bsdtar listing failed: " + (listing.stderr.strip() or str(listing.returncode))
            )
        else:
            names = [line for line in listing.stdout.splitlines() if line.strip()]
            unsafe = safe_archive_listing(names)
            if unsafe:
                result["errors"].append(
                    "Unsafe archive paths rejected: " + ", ".join(unsafe[:10])
                )
            else:
                with tempfile.TemporaryDirectory(prefix="nanoka-rar-") as temp:
                    extract_dir = Path(temp)
                    extract = subprocess.run(
                        ["bsdtar", "-xf", str(archive), "-C", str(extract_dir),
                         "--no-same-owner", "--no-same-permissions"],
                        capture_output=True, text=True, check=False,
                    )
                    if extract.returncode != 0:
                        result["errors"].append(
                            "bsdtar extraction failed: " +
                            (extract.stderr.strip() or str(extract.returncode))
                        )
                    else:
                        files = sorted(p for p in extract_dir.rglob("*") if p.is_file())
                        ext_counts = Counter(p.suffix.lower() or "[no extension]" for p in files)
                        result["file_count"] = len(files)
                        result["total_uncompressed_bytes"] = sum(p.stat().st_size for p in files)
                        result["extension_counts"] = dict(sorted(ext_counts.items()))
                        for path in files:
                            result["files"].append({
                                "path": path.relative_to(extract_dir).as_posix(),
                                "size_bytes": path.stat().st_size,
                                "sha256": sha256_file(path),
                            })
                            if path.name.lower() in {"run-manifest.json", "manifest.json"}:
                                try:
                                    data = json.loads(path.read_text(encoding="utf-8"))
                                    result["manifests"].append({
                                        "path": path.relative_to(extract_dir).as_posix(),
                                        "keys": sorted(data.keys()),
                                        "source": data.get("source"),
                                        "index_url": data.get("index_url"),
                                        "run_stamp": data.get("run_stamp"),
                                        "discovered_count": data.get("discovered_count"),
                                        "successful_pages": data.get("successful_pages"),
                                        "review_pages": data.get("review_pages"),
                                        "failed_pages": data.get("failed_pages"),
                                    })
                                except Exception as exc:
                                    result["errors"].append(
                                        f"Manifest parse failed ({path.name}): {type(exc).__name__}: {exc}"
                                    )
                            if path.suffix.lower() == ".csv" and path.name.lower() in {
                                "agents.csv", "zzz_agents_lv60_fixed.csv"
                            }:
                                try:
                                    result["csv_scans"].append(scan_csv(path, path.relative_to(extract_dir).as_posix()))
                                except Exception as exc:
                                    result["errors"].append(
                                        f"CSV parse failed ({path.name}): {type(exc).__name__}: {exc}"
                                    )
                        text_files = sorted(
                            p for p in files
                            if p.suffix.lower() == ".txt" and re.fullmatch(r"agent-\d+\.txt", p.name)
                        )
                        for text_path in text_files:
                            text_value = text_path.read_text(encoding="utf-8", errors="replace")
                            char_id = re.search(r"agent-(\d+)\.txt$", text_path.name).group(1)
                            panel = parse_text_panel(text_value)
                            panel.update(parse_header_traits(text_value))
                            result["text_panels"].append({
                                "ID": char_id,
                                "Agent": text_value.split("Faction:", 1)[0][-100:].split("Rank Evaluation", 1)[0].strip(),
                                "path": text_path.relative_to(extract_dir).as_posix(),
                                "fields": panel,
                            })
                        csv_rows = []
                        for csv_path in (p for p in files if p.suffix.lower() == ".csv" and p.name.lower() in {"agents.csv", "zzz_agents_lv60_fixed.csv"}):
                            try:
                                with csv_path.open("r", encoding="utf-8-sig", newline="") as stream:
                                    csv_rows.extend(list(csv.DictReader(stream)))
                            except Exception:
                                pass
                        panel_by_id = {item["ID"]: item["fields"] for item in result["text_panels"]}
                        stat_fields = [
                            "Rank Evaluation", "Specialty", "Attribute", "Damage Type",
                            "HP", "ATK", "DEF", "Impact", "CRIT Rate", "CRIT DMG",
                            "Laceration DMG", "Anomaly Mastery", "Anomaly Proficiency",
                            "PEN Ratio", "PEN", "Energy Regen", "Decibel Regen",
                            "Sharpness Regen",
                        ]
                        metadata_fields = [
                            "ID", "Agent", "URL", "page_title", "http_status",
                            "crawl_status", "html_sha256", "captured_at_utc",
                        ]
                        candidate_fields = metadata_fields + stat_fields + [
                            f"_status_{field}" for field in stat_fields
                        ]
                        candidate_rows = []
                        for row in csv_rows:
                            panel = panel_by_id.get(str(row.get("ID", "")), {})
                            candidate = {field: row.get(field, "") for field in metadata_fields}
                            for field in stat_fields:
                                value = panel.get(field, "")
                                candidate[field] = value
                                candidate[f"_status_{field}"] = (
                                    "ok" if value else "not_present_in_top_panel"
                                )
                            candidate_rows.append(candidate)
                        with report_csv.open("w", encoding="utf-8-sig", newline="") as stream:
                            writer = csv.DictWriter(stream, fieldnames=candidate_fields)
                            writer.writeheader()
                            writer.writerows(candidate_rows)
                        result["reconciled_csv"] = {
                            "path": report_csv.as_posix(),
                            "rows": len(candidate_rows),
                            "columns": candidate_fields,
                            "sha256": sha256_file(report_csv),
                            "note": "Candidate only; derived from captured Nanoka top-panel text. Original archive CSV is unchanged.",
                        }
                        compared_fields = [
                            "Rank Evaluation", "Specialty", "Attribute", "Damage Type", "HP", "ATK", "DEF",
                            "Impact", "CRIT Rate", "CRIT DMG", "Laceration DMG",
                            "Anomaly Mastery", "Anomaly Proficiency", "PEN Ratio", "PEN",
                            "Energy Regen", "Decibel Regen", "Sharpness Regen",
                        ]
                        comparisons = {field: {"matched": 0, "mismatch": [], "csv_blank_but_text_has_value": [], "csv_value_but_text_missing": []} for field in compared_fields}
                        for row in csv_rows:
                            panel = panel_by_id.get(str(row.get("ID", "")), {})
                            for field in compared_fields:
                                csv_value = (row.get(field) or "").strip()
                                text_value = (panel.get(field) or "").strip()
                                if csv_value and text_value:
                                    if norm_value(csv_value) == norm_value(text_value):
                                        comparisons[field]["matched"] += 1
                                    else:
                                        comparisons[field]["mismatch"].append({
                                            "ID": row.get("ID"), "Agent": row.get("Agent"),
                                            "csv": csv_value, "text": text_value,
                                        })
                                elif not csv_value and text_value:
                                    comparisons[field]["csv_blank_but_text_has_value"].append({
                                        "ID": row.get("ID"), "Agent": row.get("Agent"), "text": text_value,
                                    })
                                elif csv_value and not text_value:
                                    comparisons[field]["csv_value_but_text_missing"].append({
                                        "ID": row.get("ID"), "Agent": row.get("Agent"), "csv": csv_value,
                                    })
                        result["csv_comparisons"] = comparisons
                        result["status"] = "ok" if not result["errors"] else "partial"

    report_json.write_text(
        json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    lines = [
        "# Nanoka RAR archive inventory",
        "",
        f"- Status: **{result['status']}**",
        f"- Archive bytes: {result['archive_bytes']}",
        f"- Archive SHA256: `{result['archive_sha256']}`",
        f"- Files: {result['file_count']}",
        f"- Total uncompressed bytes: {result['total_uncompressed_bytes']}",
        f"- Extensions: `{json.dumps(result['extension_counts'], ensure_ascii=False)}`",
        "",
        "## Manifests",
        "",
    ]
    if result["manifests"]:
        for item in result["manifests"]:
            lines.append(f"- `{item['path']}`: {json.dumps(item, ensure_ascii=False)}")
    else:
        lines.append("- No recognized manifest found.")
    lines += ["", "## CSV scans", ""]
    if result["csv_scans"]:
        for scan in result["csv_scans"]:
            lines += [
                f"### {scan['path']}",
                f"- Rows: {scan['row_count']}",
                f"- Blank Rank/Rank Evaluation: {scan['rank_blank']}",
                f"- HP equals ATK: {len(scan['hp_equals_atk'])}",
                f"- HP equals DEF: {len(scan['hp_equals_def'])}",
                f"- Energy Regen value counts: `{json.dumps(scan['energy_regen_values'], ensure_ascii=False)}`",
                "",
            ]
    else:
        lines.append("- No recognized character CSV found.")
    if result.get("reconciled_csv"):
        lines += [
            "",
            "## Reconciled candidate CSV",
            "",
            f"- Path: `{result['reconciled_csv']['path']}`",
            f"- Rows: {result['reconciled_csv']['rows']}",
            f"- SHA256: `{result['reconciled_csv']['sha256']}`",
            "- Candidate only; not approved for product import.",
        ]
    lines += ["", "## CSV vs captured text panel", ""]
    for field, comparison in result["csv_comparisons"].items():
        lines.append(
            f"- {field}: matched {comparison['matched']}, "
            f"mismatch {len(comparison['mismatch'])}, "
            f"CSV blank but text has value {len(comparison['csv_blank_but_text_has_value'])}, "
            f"CSV has value but text missing {len(comparison['csv_value_but_text_missing'])}"
        )
    lines += ["", "## Errors", ""]
    lines.extend([f"- {error}" for error in result["errors"]] or ["- None"])
    lines += ["", "## File inventory", ""]
    lines.extend(
        f"- `{item['path']}` — {item['size_bytes']} bytes — SHA256 `{item['sha256']}`"
        for item in result["files"]
    )
    report_md.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(json.dumps({
        "status": result["status"],
        "file_count": result["file_count"],
        "total_uncompressed_bytes": result["total_uncompressed_bytes"],
        "errors": result["errors"],
        "report_json": str(report_json),
        "report_md": str(report_md),
    }, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
