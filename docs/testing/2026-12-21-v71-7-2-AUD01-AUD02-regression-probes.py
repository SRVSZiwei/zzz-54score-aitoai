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


class NativeLoadAndRecoveryProbes(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = HTML_PATH.read_text(encoding="utf-8")
        cls.builder = BUILDER_PATH.read_text(encoding="utf-8")

    def test_native_load_distinguishes_missing_file_from_read_error(self):
        load_start = self.builder.find("    def load_save(self):")
        load_end = self.builder.find("    def write_save(self, payload):", load_start)
        self.assertGreaterEqual(load_start, 0)
        self.assertGreater(load_end, load_start)
        load = self.builder[load_start:load_end]
        self.assertIn("return None", load)
        self.assertIn("raise RuntimeError", load)

    def test_native_hydrate_does_not_sync_after_failed_read(self):
        hydrate_start = self.html.find("const hydrateFromPywebview = async () =>")
        hydrate_end = self.html.find("let pywebviewBootStarted", hydrate_start)
        self.assertGreaterEqual(hydrate_start, 0)
        hydrate = self.html[hydrate_start:hydrate_end]
        self.assertIn("nativeSaveReadOk = false", hydrate)
        self.assertRegex(hydrate, r"if \(nativeSaveReadOk\)\s*\{[\s\S]*?syncDesktopDiskSave\(\)")
        self.assertIn("Native save read timed out", hydrate)

    def test_linked_file_is_validated_before_handle_activation(self):
        bind_start = self.html.find("document.getElementById('btn-bind-local-save')?.addEventListener")
        bind_end = self.html.find("function buildCleanOfflineHtmlString()", bind_start)
        self.assertGreaterEqual(bind_start, 0)
        bind = self.html[bind_start:bind_end]
        activation = bind.find("linkedFileHandle = handle")
        self.assertGreater(activation, 0)
        self.assertLess(bind.find("JSON.parse(txt)"), activation)
        self.assertLess(bind.find("isValidDesktopPayload(parsed)"), activation)
        self.assertLess(bind.find("isValidBoxData(parsed)"), activation)

    def test_blank_linked_file_requires_explicit_initialization_confirmation(self):
        bind_start = self.html.find("document.getElementById('btn-bind-local-save')?.addEventListener")
        bind_end = self.html.find("function buildCleanOfflineHtmlString()", bind_start)
        bind = self.html[bind_start:bind_end]
        self.assertRegex(bind, r"if \(!txt\s*&&\s*!confirm\(")
        self.assertIn("linkedFileHandle = handle", bind)

    @unittest.expectedFailure
    def test_localstorage_raw_values_are_retained_in_recovery_state(self):
        # Current boot guards prevent routine overwrite, but raw strings are
        # scoped to initializer try blocks and are not retained for recovery export.
        self.assertRegex(
            self.html,
            r"(?:rawStorageSnapshot|storageRecoveryRaw|rawLocalStorageValues)\s*=",
        )


class ImportTransactionProbes(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = HTML_PATH.read_text(encoding="utf-8")
        start = cls.html.find("document.getElementById('btn-io-confirm')?.addEventListener")
        end = cls.html.find("document.getElementById('btn-io-download')", start)
        if end < 0:
            end = cls.html.find("function ", start + 50)
        if start < 0 or end < 0:
            raise AssertionError("Cannot isolate JSON import handler")
        cls.import_handler = cls.html[start:end]

    @unittest.expectedFailure
    def test_empty_box_only_import_requires_explicit_clear_confirmation(self):
        # {} currently passes isValidBoxData and is applied as an empty Box.
        self.assertRegex(
            self.import_handler,
            r"Object\.keys\(cleaned\)\.length\s*===\s*0[\s\S]{0,500}confirm\(",
        )

    @unittest.expectedFailure
    def test_empty_full_payload_box_requires_explicit_clear_confirmation(self):
        # A valid full payload with box:{} also has no empty-Box confirmation.
        self.assertRegex(
            self.import_handler,
            r"if\s*\(hasFullBox[\s\S]{0,1800}confirm\(",
        )

    def test_unknown_box_only_root_is_rejected_before_apply(self):
        self.assertIn("Object.keys(parsed).some(k => !AGENTS[k])", self.import_handler)
        self.assertIn("Unrecognized object", self.import_handler)

    def test_full_payload_is_validated_before_state_mutation(self):
        self.assertIn("if (hasFullBox && !isValidDesktopPayload(parsed))", self.import_handler)
        self.assertLess(self.import_handler.find("isValidDesktopPayload(parsed)"),
                        self.import_handler.find("userBox = cleaned"))




class MultiDestinationWriteEntryProbes(unittest.TestCase):
    """Static contracts for cross-destination write outcomes and linked bind."""

    @classmethod
    def setUpClass(cls):
        cls.html = HTML_PATH.read_text(encoding="utf-8")
        hydrate_start = cls.html.find("const hydrateFromPywebview = async () =>")
        hydrate_end = cls.html.find("let pywebviewBootStarted", hydrate_start)
        if hydrate_start < 0 or hydrate_end < 0:
            raise AssertionError("Cannot isolate native hydrate function")
        cls.hydrate = cls.html[hydrate_start:hydrate_end]

        bind_start = cls.html.find(
            "document.getElementById('btn-bind-local-save')?.addEventListener"
        )
        bind_end = cls.html.find("function buildCleanOfflineHtmlString()", bind_start)
        if bind_start < 0 or bind_end < 0:
            raise AssertionError("Cannot isolate linked JSON bind handler")
        cls.bind = cls.html[bind_start:bind_end]

        cls.flush = extract_named_js_function(
            cls.html,
            "async function flushPendingSaves()",
            "window.__ZZZ54_FLUSH_SAVES",
        )

    @unittest.expectedFailure
    def test_native_hydrate_browser_cache_write_failure_has_explicit_result(self):
        # A warning toast is not a per-destination persistence result.
        self.assertRegex(
            self.hydrate,
            r"browserStorage(?:Write)?(?:Status|Result|Ok)|storageWriteResults",
        )

    @unittest.expectedFailure
    def test_linked_bind_refuses_activation_while_unrepaired_sections_are_blocked(self):
        activation = self.bind.find("linkedFileHandle = handle")
        self.assertGreater(activation, 0)
        guard = re.search(
            r"if\s*\(\s*boxStorageReadBlocked\s*\|\|\s*notesStorageReadBlocked"
            r"\s*\|\|\s*portraitsStorageReadBlocked\s*\|\|\s*prefsStorageReadBlocked",
            self.bind[:activation],
        )
        self.assertIsNotNone(
            guard,
            "Linked destination must not be activated as writable while any unrepaired section is blocked",
        )

    @unittest.expectedFailure
    def test_linked_bind_success_message_requires_a_confirmed_write_or_readonly_state(self):
        message = self.bind.find("已讀取並綁定本機自動存檔")
        self.assertGreater(message, 0)
        before_message = self.bind[:message]
        self.assertRegex(
            before_message,
            r"await\s+(?:flushPendingSaves|flushAllSaves|writeLinkedFileNow)\s*\(",
        )

    @unittest.expectedFailure
    def test_flush_distinguishes_browser_only_persistence_from_no_destination(self):
        self.assertRegex(
            self.flush,
            r"browserStorageOnly|browser_storage_only|localStorageDestination",
        )

    def test_linked_write_waits_for_close_and_attempts_abort_on_failure(self):
        queue = extract_named_js_function(
            self.html,
            "function queueLinkedFileWrite(",
            "async function flushPendingSaves()",
        )
        self.assertIn("await writable.write(payloadStr)", queue)
        self.assertIn("await writable.close()", queue)
        self.assertIn("await writable.abort()", queue)


if __name__ == "__main__":
    unittest.main(verbosity=2)
