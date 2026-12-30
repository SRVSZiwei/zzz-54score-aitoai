#!/usr/bin/env python3
"""Exact aggregate-vector enumeration for the v71.12 Sunbringer proxy score.

Standard library only. Enumerates every per-slot four-distinct-stat, nine-roll
composition under the declared six-slot main-stat exclusions, retaining a
slot witness for each aggregate vector.

Score panel values are benchmark-anchored deltas, not a verified absolute
panel reconstruction. See the companion audit report.
"""
from itertools import combinations, product
import json

CATEGORIES = ("def_pct", "def_flat", "crit_rate", "crit_dmg", "pen_flat")
ROLL = {"def_pct": 4.8, "def_flat": 15.0, "crit_rate": 2.4,
        "crit_dmg": 4.8, "pen_flat": 9.0}
BASE_DEF = 887.0
ANCHOR = {"def_pct": 25, "def_flat": 5, "crit_rate": 15,
          "crit_dmg": 6, "pen_flat": 3}
ANCHOR_PANEL = {"def": 3023.0, "cr": 129.3, "pen": 27.0}

SCENARIOS = {
    "IV_CR_V_Fire_VI_DEF": ("crit_rate", "fire_dmg"),
    "IV_CR_V_DEF_VI_DEF": ("crit_rate", "def_pct"),
    "IV_DEF_V_DEF_VI_DEF": ("def_pct", "def_pct"),
    "IV_DEF_V_Fire_VI_DEF": ("def_pct", "fire_dmg"),
}


def exclusions(main4, main5):
    return [set(), set(), {"def_flat"},
            {main4}, {main5} if main5 in CATEGORIES else set(),
            {"def_pct"}]


def slot_options(excluded):
    allowed = [c for c in CATEGORIES if c not in excluded]
    out = []
    for chosen in combinations(allowed, 4):
        for values in product(range(1, 7), repeat=4):
            if sum(values) != 9:
                continue
            row = {c: 0 for c in CATEGORIES}
            row.update(dict(zip(chosen, values)))
            out.append(tuple(row[c] for c in CATEGORIES))
    return out


def panel_for(vector):
    d_pct, d_flat, cr_rolls, cd_rolls, pen_rolls = vector
    defense = (ANCHOR_PANEL["def"]
               + (d_pct - ANCHOR["def_pct"]) * BASE_DEF * ROLL["def_pct"] / 100
               + (d_flat - ANCHOR["def_flat"]) * ROLL["def_flat"])
    crit_rate = (ANCHOR_PANEL["cr"]
                 + (cr_rolls - ANCHOR["crit_rate"]) * ROLL["crit_rate"]
                 + (cd_rolls - ANCHOR["crit_dmg"]) * ROLL["crit_dmg"] * 0.35)
    penetration = (ANCHOR_PANEL["pen"]
                   + (pen_rolls - ANCHOR["pen_flat"]) * ROLL["pen_flat"])
    return defense, crit_rate, penetration


def calc_p(defense, crit_rate, penetration):
    combat_cr = crit_rate + 72.0
    p1 = min(1.0, max(0.0, combat_cr / 100.0))
    p2 = min(1.0, max(0.0, (combat_cr - 100.0) / 100.0))
    sharp_crit = (1.0 + p1 * 1.50) * (1.0 + p2 * 1.50)
    enemy_def_mult = 794.0 / (max(1.0, 953.0 * 0.80 - max(0.0, penetration)) + 794.0)
    return max(0.0, defense) * 1.15 * sharp_crit * enemy_def_mult


BASELINE_SCORE = calc_p(ANCHOR_PANEL["def"], ANCHOR_PANEL["cr"], ANCHOR_PANEL["pen"])


def validate_witness(vector, excluded, witness):
    if len(witness) != 6:
        return False
    totals = [0] * len(CATEGORIES)
    for slot_index, row in enumerate(witness):
        present = [i for i, value in enumerate(row) if value]
        if len(present) != 4 or sum(row) != 9:
            return False
        if any(CATEGORIES[i] in excluded[slot_index] for i in present):
            return False
        if any(row[i] < 1 or row[i] > 6 for i in present):
            return False
        totals = [a + b for a, b in zip(totals, row)]
    return tuple(totals) == tuple(vector)


def solve_scenario(main4, main5):
    excluded = exclusions(main4, main5)
    options = [slot_options(x) for x in excluded]
    states = {(0, 0, 0, 0, 0): ()}
    for slot_rows in options:
        next_states = {}
        for aggregate, witness in states.items():
            for row in slot_rows:
                nxt = tuple(a + b for a, b in zip(aggregate, row))
                if nxt not in next_states:
                    next_states[nxt] = witness + (row,)
        states = next_states

    ranked = []
    for vector, witness in states.items():
        panel = panel_for(vector)
        value = calc_p(*panel) / BASELINE_SCORE * 100.0
        ranked.append((value, vector, panel, witness))
    ranked.sort(key=lambda item: item[0], reverse=True)
    best = ranked[0]
    assert validate_witness(best[1], excluded, best[3])
    return {
        "aggregate_vectors_exhaustively_enumerated": len(states),
        "best_score_percent_of_anchor": best[0],
        "best_vector": dict(zip(CATEGORIES, best[1])),
        "best_panel": dict(zip(("def", "cr", "pen"), best[2])),
        "best_witness": [
            {CATEGORIES[i]: count for i, count in enumerate(row) if count}
            for row in best[3]
        ],
        "best_witness_valid": validate_witness(best[1], excluded, best[3]),
        "runner_up": [
            {"score": item[0], "vector": dict(zip(CATEGORIES, item[1])),
             "panel": dict(zip(("def", "cr", "pen"), item[2]))}
            for item in ranked[1:4]
        ],
        "assumptions": {
            "main_stats": ["I=HP_flat", "II=ATK_flat", "III=DEF_flat",
                           f"IV={main4}", f"V={main5}", "VI=DEF%"],
            "each_disc": "four distinct substats; each starts at one roll; nine total; max six per stat",
            "all_54_rolls_in_five_scored_categories": True,
            "unscored_substats_not_included": True,
            "score": "v71.12 Sunbringer calcP formula with benchmark-anchored panel deltas"
        }
    }


def main():
    output = {name: solve_scenario(*mains) for name, mains in SCENARIOS.items()}
    print(json.dumps(output, ensure_ascii=False, indent=2))
    print("PASS: exhaustive aggregate-vector enumeration completed for all four scenarios")


if __name__ == "__main__":
    main()
