#!/usr/bin/env python3
"""Generic six-slot substat-roll feasibility witness (standard library only)."""
from __future__ import annotations
from functools import lru_cache
from itertools import combinations, product
import json


def _slot_candidates(categories, excluded, rolls_per_slot=9, min_per_stat=1, max_per_stat=6):
    allowed = [i for i, name in enumerate(categories) if name not in excluded]
    rows = []
    for chosen in combinations(allowed, 4):
        for values in product(range(min_per_stat, max_per_stat + 1), repeat=4):
            if sum(values) != rolls_per_slot:
                continue
            row = [0] * len(categories)
            for i, value in zip(chosen, values):
                row[i] = value
            rows.append(tuple(row))
    return rows


def solve_witness(target, categories, excluded_by_slot, rolls_per_slot=9,
                  min_per_stat=1, max_per_stat=6):
    """Return six per-slot maps, or None. Each slot has exactly four distinct stats."""
    if len(target) != len(categories) or len(excluded_by_slot) != 6:
        raise ValueError("target/category length mismatch or slot count is not six")
    if len(set(categories)) != len(categories):
        raise ValueError("category names must be unique")
    if any(type(v) is not int or v < 0 for v in target):
        raise ValueError("target values must be non-negative integers")
    if sum(target) != rolls_per_slot * 6:
        return None

    candidates = [
        _slot_candidates(categories, set(excluded), rolls_per_slot, min_per_stat, max_per_stat)
        for excluded in excluded_by_slot
    ]
    if any(not rows for rows in candidates):
        return None

    @lru_cache(maxsize=None)
    def search(slot, remaining):
        if slot == 6:
            return () if all(v == 0 for v in remaining) else None
        for row in candidates[slot]:
            if any(value > rem for value, rem in zip(row, remaining)):
                continue
            next_remaining = tuple(rem - value for rem, value in zip(remaining, row))
            feasible = True
            for i, category in enumerate(categories):
                max_future = sum(
                    category not in excluded_by_slot[j] for j in range(slot + 1, 6)
                ) * max_per_stat
                if next_remaining[i] > max_future:
                    feasible = False
                    break
            if not feasible:
                continue
            tail = search(slot + 1, next_remaining)
            if tail is not None:
                return (row,) + tail
        return None

    witness = search(0, tuple(target))
    if witness is None:
        return None
    return [
        {categories[i]: count for i, count in enumerate(row) if count}
        for row in witness
    ]


def validate_witness(target, categories, excluded_by_slot, witness,
                     rolls_per_slot=9, min_per_stat=1, max_per_stat=6):
    if witness is None or len(witness) != 6:
        return False
    totals = {category: 0 for category in categories}
    for slot_index, slot in enumerate(witness):
        if len(slot) != 4:
            return False
        if any(key not in categories or key in excluded_by_slot[slot_index]
               for key in slot):
            return False
        if any(type(value) is not int or not min_per_stat <= value <= max_per_stat
               for value in slot.values()):
            return False
        if sum(slot.values()) != rolls_per_slot:
            return False
        for key, value in slot.items():
            totals[key] += value
    return totals == dict(zip(categories, target))


def main():
    categories = ["def_pct", "def_flat", "crit_rate", "crit_dmg", "pen_flat"]
    target = [26, 2, 14, 6, 6]
    # Slots 1/2/5 have unrelated flat main stats; slot 3 has flat DEF,
    # slot 4 has CR, slot 6 has DEF%. Slot 5 is assumed Fire DMG%.
    excluded = [[], [], ["def_flat"], ["crit_rate"], [], ["def_pct"]]
    witness = solve_witness(target, categories, excluded)
    result = {
        "target": dict(zip(categories, target)),
        "witness": witness,
        "slot_roll_totals": [sum(slot.values()) for slot in witness] if witness else None,
        "valid": validate_witness(target, categories, excluded, witness),
        "assumptions": {
            "main_stats": ["HP_flat", "ATK_flat", "DEF_flat", "CR", "Fire_DMG_pct", "DEF_pct"],
            "four_distinct_substats_per_disc": True,
            "nine_roll_occurrences_per_disc": True,
            "each_substat_occurs_1_to_6_times_per_disc": True,
            "all_54_roll_occurrences_are_in_the_five_scored_categories": True
        }
    }
    print(json.dumps(result, ensure_ascii=False, indent=2))
    if not result["valid"]:
        raise SystemExit("FAIL: no valid six-slot witness")
    print("PASS: six-slot witness is internally valid")


if __name__ == "__main__":
    main()
