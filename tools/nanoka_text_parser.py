# -*- coding: utf-8 -*-
"""Pure Nanoka top-panel text parser shared by the crawler and audit tools."""
from __future__ import annotations

import re


FIELDS = {
    "HP": ["HP", "Max HP", "生命值", "最大生命值"],
    "ATK": ["ATK", "攻击力", "攻擊力"],
    "DEF": ["DEF", "防御力", "防禦力"],
    "Impact": ["Impact", "冲击力", "衝擊力"],
    "CRIT Rate": ["CRIT Rate", "Crit Rate", "暴击率", "暴擊率"],
    "CRIT DMG": ["CRIT DMG", "Crit DMG", "暴击伤害", "暴擊傷害"],
    "PEN Ratio": ["PEN Ratio", "穿透率", "穿透比率"],
    "PEN": ["PEN", "Pen", "穿透值"],
    "Anomaly Mastery": ["Anomaly Mastery", "异常掌控", "異常掌控"],
    "Anomaly Proficiency": ["Anomaly Proficiency", "异常精通", "異常精通"],
    "Energy Regen": ["Energy Regen", "能量自动回复", "能量自動回復"],
    "Decibel Regen": ["Decibel Regen", "分贝回复", "分貝回復"],
    "Laceration DMG": ["Laceration DMG", "裂傷傷害", "裂伤伤害"],
    "Rank Evaluation": ["Rank Evaluation", "Rank", "Rarity", "评级", "評級"],
    "Specialty": ["Specialty", "特性", "職業", "职业"],
    "Attribute": ["Attribute", "属性", "屬性"],
    "Damage Type": ["Damage Type", "伤害类型", "傷害類型"],
    "Sharpness Regen": ["Sharpness Regen", "锐能自动累积", "銳能自動累積"],
}
NUMERIC = set(FIELDS) - {"Rank Evaluation", "Specialty", "Attribute", "Damage Type"}
NUMBER_RE = re.compile(r"(?<![\\w.])[-+]?\\d[\\d,]*(?:\\.\\d+)?\\s*%?")


def norm(text: str) -> str:
    return re.sub(r"\\s+", " ", (text or "")).strip()


def parse_number(text: str) -> list[str]:
    values = NUMBER_RE.findall(text.replace("\\u00a0", " "))
    return [norm(value).replace(",", "").replace(" ", "") for value in values]


def norm_value(value: str) -> str:
    return re.sub(r"\\s+", "", (value or "").replace(",", "")).casefold()


def extract_header_summary(body_text: str) -> dict:
    """Parse Specialty • Attribute • Damage Type from the page header."""
    prefix = body_text.split("Faction:", 1)[0]
    parts = [norm(part) for part in prefix.split("•")]
    if len(parts) < 3:
        return {}
    specialty = re.sub(r"^\\s*\\d+(?:\\.\\d+)?%\\s*", "", parts[0]).strip()
    attribute = parts[1]
    damage_raw = parts[2]
    damage_types = ["Slash / Strike", "Slash/Strike", "Slash", "Strike", "Pierce"]
    damage_type = next(
        (item for item in damage_types if damage_raw.lower().startswith(item.lower())),
        "",
    )
    if not specialty or not attribute or not damage_type:
        return {}
    return {
        "Specialty": specialty.title(),
        "Attribute": attribute.title(),
        "Damage Type": damage_type.title(),
        "raw": " • ".join(parts[:3]),
    }


def parse_body_panel(body_text: str) -> dict:
    """Parse the collapsed top-level stat panel; preserve missing/ambiguous states."""
    start = body_text.find("Rank Evaluation")
    if start < 0:
        return {}
    end = body_text.find("Promotion Materials", start)
    panel = body_text[start:end] if end >= 0 else body_text[start:start + 1200]
    all_labels = sorted(
        {alias for aliases in FIELDS.values() for alias in aliases},
        key=len,
        reverse=True,
    )
    next_label_pattern = "|".join(re.escape(alias) for alias in all_labels)
    parsed = {}
    for field, aliases in FIELDS.items():
        for label in sorted(aliases, key=len, reverse=True):
            label_expr = r"PEN(?!\\s+Ratio)" if label.lower() == "pen" else re.escape(label)
            pattern = re.compile(
                rf"(?<!\\w){label_expr}(?!\\w)\\s+(.+?)(?=\\s+(?:{next_label_pattern})(?!\\w)\\s+|$)",
                re.IGNORECASE,
            )
            match = pattern.search(panel)
            if not match:
                continue
            raw = match.group(1).strip()
            if field in NUMERIC:
                values = parse_number(raw)
                if len(values) != 1:
                    parsed[field] = {
                        "value": "",
                        "status": "ambiguous" if len(values) > 1 else "missing",
                        "evidence": {
                            "method": "body_text",
                            "label": label,
                            "raw": raw,
                            "candidates": values,
                        },
                    }
                else:
                    parsed[field] = {
                        "value": values[0],
                        "status": "ok",
                        "evidence": {"method": "body_text", "label": label, "raw": raw},
                    }
            else:
                parsed[field] = {
                    "value": raw,
                    "status": "ok",
                    "evidence": {"method": "body_text", "label": label, "raw": raw},
                }
            break
    return parsed


def reconcile_dom_body_value(dom_value: str, fallback: dict | None, dom_evidence: dict | None = None) -> dict:
    """Accept DOM extraction only when the top-panel text independently confirms it.

    DOM selectors can match values elsewhere on the page (for example a skill or
    mindscape detail). A DOM-only value is therefore ambiguous, not a verified
    top-level stat. Missing values remain blank rather than being inferred.
    """
    dom_value = (dom_value or "").strip()
    dom_evidence = dom_evidence or {}
    if fallback is None:
        if dom_value:
            return {
                "value": "",
                "status": "ambiguous",
                "evidence": {
                    "method": "dom_without_top_panel_confirmation",
                    "dom_value": dom_value,
                    "dom_evidence": dom_evidence,
                },
            }
        return {"value": "", "status": "missing", "evidence": {"method": "no_top_panel_value"}}
    if fallback.get("status") != "ok":
        return {
            "value": "",
            "status": fallback.get("status", "missing"),
            "evidence": {
                "method": "top_panel_not_confirmed",
                "dom_value": dom_value,
                "dom_evidence": dom_evidence,
                "body_text_evidence": fallback.get("evidence", {}),
            },
        }
    body_value = str(fallback.get("value", "")).strip()
    if not dom_value:
        return {
            "value": body_value,
            "status": "ok",
            "evidence": {"method": "body_text_fallback", "body_text_evidence": fallback.get("evidence", {})},
        }
    if norm_value(dom_value) == norm_value(body_value):
        return {
            "value": dom_value,
            "status": "ok",
            "evidence": {
                "method": "dom_body_text_agreement",
                "dom_evidence": dom_evidence,
                "body_text_evidence": fallback.get("evidence", {}),
            },
        }
    return {
        "value": "",
        "status": "ambiguous",
        "evidence": {
            "method": "dom_body_text_disagreement",
            "dom_value": dom_value,
            "body_text_value": body_value,
            "dom_evidence": dom_evidence,
            "body_text_evidence": fallback.get("evidence", {}),
        },
    }
