# -*- coding: utf-8 -*-
"""Regression tests for Nanoka's top-panel text parser."""
import unittest

from nanoka_text_parser import extract_header_summary, parse_body_panel, reconcile_dom_body_value


class NanokaTextParserTests(unittest.TestCase):
    def test_attack_specialty_is_not_mistaken_for_atk_label(self):
        text = (
            "ATTACK • PHYSICAL • SLASH Nekomata ★ ★ ★ ★ ★ Faction: Cunning Hares "
            "Rank Evaluation S-Rank Specialty Attack HP 7,560 ATK 910 DEF 587 "
            "Impact 92 CRIT Rate 19.4% CRIT DMG 50% PEN Ratio 0% "
            "Anomaly Mastery 97 Anomaly Proficiency 96 Energy Regen 1.2 "
            "Promotion Materials"
        )
        panel = parse_body_panel(text)
        self.assertEqual(panel["HP"]["value"], "7560")
        self.assertEqual(panel["ATK"]["value"], "910")
        self.assertEqual(panel["DEF"]["value"], "587")
        self.assertEqual(panel["Specialty"]["value"], "Attack")
        header = extract_header_summary(text)
        self.assertEqual(header["Specialty"], "Attack")
        self.assertEqual(header["Attribute"], "Physical")
        self.assertEqual(header["Damage Type"], "Slash")

    def test_defense_specialty_is_not_mistaken_for_def_label(self):
        text = (
            "DEFENSE • PHYSICAL • SLASH / STRIKE Caesar ★ ★ ★ ★ ★ "
            "Faction: Sons of Calydon Rank Evaluation S-Rank Specialty Defense "
            "HP 9,526 ATK 753 DEF 753 Impact 123 CRIT Rate 5% CRIT DMG 50% "
            "PEN Ratio 0% Anomaly Mastery 87 Anomaly Proficiency 90 "
            "Energy Regen 1.2 Promotion Materials"
        )
        panel = parse_body_panel(text)
        self.assertEqual(panel["HP"]["value"], "9526")
        self.assertEqual(panel["ATK"]["value"], "753")
        self.assertEqual(panel["DEF"]["value"], "753")
        self.assertEqual(panel["Specialty"]["value"], "Defense")

    def test_armorer_keeps_laceration_and_sharpness_separate_from_crit(self):
        text = (
            "0% ARMORER • GENESIS FLARE • SLASH Sunbringer ★ ★ ★ ★ ★ "
            "Faction: Unknown Rank Evaluation S-Rank Specialty Armorer "
            "HP 5,736 ATK 626 DEF 441 Impact 93 CRIT Rate 33.8% "
            "Laceration DMG 150% Anomaly Mastery 78 Anomaly Proficiency 77 "
            "PEN Ratio 0% Energy Regen 0 Sharpness Regen 1.5 Promotion Materials"
        )
        panel = parse_body_panel(text)
        self.assertEqual(panel["Laceration DMG"]["value"], "150%")
        self.assertEqual(panel["Energy Regen"]["value"], "0")
        self.assertEqual(panel["Sharpness Regen"]["value"], "1.5")
        self.assertNotIn("CRIT DMG", panel)
        header = extract_header_summary(text)
        self.assertEqual(header["Specialty"], "Armorer")
        self.assertEqual(header["Attribute"], "Genesis Flare")
        self.assertEqual(header["Damage Type"], "Slash")

    def test_decibel_regen_is_not_energy_regen(self):
        text = (
            "RUPTURE • ICE • SLASH Hugie ★ ★ ★ ★ ★ Faction: Unknown "
            "Rank Evaluation S-Rank Specialty Rupture HP 8,250 ATK 880 DEF 437 "
            "Impact 93 CRIT Rate 19.4% CRIT DMG 50% Anomaly Mastery 94 "
            "Anomaly Proficiency 93 Decibel Regen 2 Promotion Materials"
        )
        panel = parse_body_panel(text)
        self.assertEqual(panel["Decibel Regen"]["value"], "2")
        self.assertNotIn("Energy Regen", panel)

    def test_dom_only_value_is_ambiguous_without_top_panel_confirmation(self):
        result = reconcile_dom_body_value(
            "4",
            None,
            {"selector": "example DOM node"},
        )
        self.assertEqual(result["value"], "")
        self.assertEqual(result["status"], "ambiguous")
        self.assertEqual(
            result["evidence"]["method"],
            "dom_without_top_panel_confirmation",
        )

    def test_dom_and_body_text_agreement_is_accepted(self):
        result = reconcile_dom_body_value(
            "33.8%",
            {
                "value": "33.8%",
                "status": "ok",
                "evidence": {"method": "body_text"},
            },
            {"selector": "stat row"},
        )
        self.assertEqual(result["value"], "33.8%")
        self.assertEqual(result["status"], "ok")

    def test_dom_and_body_text_disagreement_is_ambiguous(self):
        result = reconcile_dom_body_value(
            "4",
            {
                "value": "50%",
                "status": "ok",
                "evidence": {"method": "body_text"},
            },
            {"selector": "other panel"},
        )
        self.assertEqual(result["value"], "")
        self.assertEqual(result["status"], "ambiguous")

    def test_body_text_fallback_is_used_when_dom_is_blank(self):
        result = reconcile_dom_body_value(
            "",
            {
                "value": "150%",
                "status": "ok",
                "evidence": {"method": "body_text"},
            },
        )
        self.assertEqual(result["value"], "150%")
        self.assertEqual(result["status"], "ok")

    def test_ambiguous_body_text_never_accepts_dom_value(self):
        result = reconcile_dom_body_value(
            "07",
            {
                "value": "",
                "status": "ambiguous",
                "evidence": {"candidates": ["07", "7"]},
            },
        )
        self.assertEqual(result["value"], "")
        self.assertEqual(result["status"], "ambiguous")


if __name__ == "__main__":
    unittest.main()
