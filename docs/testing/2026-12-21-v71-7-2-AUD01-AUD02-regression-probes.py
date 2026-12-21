#!/usr/bin/env python3
"""AUD-01/AUD-02 regression probes for the current v71 save implementation.

Run from any directory:
    python docs/testing/2026-12-21-v71-7-2-AUD01-AUD02-regression-probes.py

Known defects are marked expectedFailure so the baseline run can distinguish
reproduced defects (expected failures) from unexpected regressions.
"""
from __future__ import annotations

import ast
import math
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
HTML_PATH = ROOT / "shared" / "app" / "ZZZ54Score_v70_Source.html"
BUILDER_PATH = (
    ROOT / "desktop" / "build" / "python"
    / "Zzz_54score_Desktop_Builder_V71_Hotfix4_Py315_Diag_R3.py"
)


def load_builder_validator():
    source = BUILDER_PATH.read_text(encoding="utf-8")
    builder_tree = ast.parse(source, filename=str(BUILDER_PATH))
    entry_node = next(
        item.value for item in ast.walk(builder_tree)
        if isinstance(item, ast.Assign)
        and any(isinstance(target, ast.Name) and target.id == "ENTRY_TEMPLATE" for target in item.targets)
    )
    if not isinstance(entry_node, ast.Constant) or not isinstance(entry_node.value, str):
        raise AssertionError("Builder ENTRY_TEMPLATE source is not a literal string")
    tree = ast.parse(entry_node.value, filename=str(BUILDER_PATH) + "::ENTRY_TEMPLATE")
    node = next(
        item for item in ast.walk(tree)
        if isinstance(item, (ast.FunctionDef, ast.AsyncFunctionDef))
        and item.name == "_is_valid_player_save_dict"
    )
    module = ast.Module(body=[node], type_ignores=[])
    namespace = {"math": math}
    exec(compile(ast.fix_missing_locations(module), str(BUILDER_PATH), "exec"), namespace)
    return namespace["_is_valid_player_save_dict"]


def extract_named_js_function(source: str, signature: str, next_marker: str) -> str:
    start = source.find(signature)
    if start < 0:
        raise AssertionError(f"Missing JS function: {signature}")
    end = source.find(next_marker, start)
    if end < 0:
        raise AssertionError(f"Missing end marker after: {signature}")
    return source[start:end]


class SchemaParityProbes(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.validate = staticmethod(load_builder_validator())

    def rejected(self, payload):
        return self.assertFalse(
            self.validate(payload),
            "Builder accepted a payload that HTML hydrate must reject",
        )

    @unittest.expectedFailure
    def test_unknown_agent_in_box_is_rejected(self):
        self.rejected({"box": {"__unknown_agent__": {}}})

    @unittest.expectedFailure
    def test_unknown_agent_in_notes_is_rejected(self):
        self.rejected({"box": {}, "notes": {"__unknown_agent__": "note"}})

    @unittest.expectedFailure
    def test_unknown_agent_in_portraits_is_rejected(self):
        self.rejected({
            "box": {},
            "portraits": {"__unknown_agent__": "data:image/png;base64,AA=="},
        })

    @unittest.expectedFailure
    def test_unknown_preferences_agent_is_rejected(self):
        self.rejected({"box": {}, "prefs": {"agent": "__unknown_agent__"}})

    @unittest.expectedFailure
    def test_variant_index_equal_to_variant_count_is_rejected(self):
        # miyabi is present in the v71 registry; its current variant list is finite.
        self.rejected({"box": {}, "prefs": {"agent": "miyabi", "variantIdx": 999}})

    @unittest.expectedFailure
    def test_unknown_agent_in_team_slots_is_rejected(self):
        slots = [
            {"id": "__unknown_agent__", "pct": 100, "m": 0, "w": 1}
            for _ in range(3)
        ]
        self.rejected({"box": {}, "prefs": {"teamSlots": slots}})

    @unittest.expectedFailure
    def test_unknown_agent_variant_context_is_rejected(self):
        self.rejected({
            "box": {},
            "prefs": {"w0ByVariant": {"__unknown_agent__::m0": {"tier": "sRank"}}},
        })

    @unittest.expectedFailure
    def test_unknown_custom_delta_field_is_rejected(self):
        self.rejected({
            "box": {},
            "prefs": {
                "w0ByVariant": {
                    "miyabi::m0": {
                        "tier": "custom",
                        "custom": {"deltas": {"__unknown_field__": 1}},
                    }
                }
            },
        })

    def test_builder_still_rejects_non_finite_box_values(self):
        self.assertFalse(self.validate({"box": {"miyabi": {"pct": float("nan")}}}))

    def test_builder_accepts_minimal_empty_save(self):
        self.assertTrue(self.validate({"box": {}}))


class FlushContractProbes(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = HTML_PATH.read_text(encoding="utf-8")
        cls.builder = BUILDER_PATH.read_text(encoding="utf-8")
        cls.flush = extract_named_js_function(
            cls.html,
            "async function flushPendingSaves()",
            "window.__ZZZ54_FLUSH_SAVES",
        )
        close_start = cls.builder.find("        def _on_closing():")
        close_end = cls.builder.find("        try:\n            window.events.shown", close_start)
        if close_start < 0 or close_end < 0:
            raise AssertionError("Cannot isolate Builder _on_closing callback")
        cls.close = cls.builder[close_start:close_end]

    @unittest.expectedFailure
    def test_blocked_flush_clears_historical_success_flags(self):
        blocked_branch = self.flush.split("} else {", 1)[1]
        self.assertRegex(blocked_branch, r"desktopDiskSaveLastOk\s*=\s*false")
        self.assertRegex(blocked_branch, r"linkedFileSaveLastOk\s*=\s*false")

    @unittest.expectedFailure
    def test_flush_exposes_explicit_blocked_status(self):
        self.assertRegex(
            self.flush,
            r"blocked_preserved|status\s*:\s*['\"]blocked",
        )

    @unittest.expectedFailure
    def test_builder_close_distinguishes_flush_statuses(self):
        self.assertRegex(
            self.close,
            r"blocked_preserved|no_destination|partial_failure|readonly",
        )

    @unittest.expectedFailure
    def test_flush_without_any_persistent_destination_is_not_reported_as_success(self):
        # A fresh page starts with both historical flags True. The flush contract
        # must explicitly distinguish no destination from a completed save.
        self.assertRegex(
            self.flush,
            r"no_destination|hasPersistentDestination|hasWriteDestination",
        )

    @unittest.expectedFailure
    def test_browser_storage_write_failure_is_included_in_flush_result(self):
        # localStorage setItem failures currently only show a toast; the flush
        # result has no browser-storage outcome to prevent a false success.
        self.assertRegex(
            self.flush,
            r"browserStorage|localStorageWrite|storageWriteStatus",
        )

    def test_builder_close_does_cancel_on_false_result(self):
        self.assertIn("if not flush_ok:", self.close)
        self.assertIn("return False", self.close)


if __name__ == "__main__":
    unittest.main(verbosity=2)
