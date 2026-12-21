#!/usr/bin/env python3
"""Execute selected production Builder save methods without importing Windows UI dependencies.

Run from repository root:
  python docs/testing/2026-12-19-v71-wp15-production-save-guard-tests.py

Only synthetic temporary files are used. The production source is parsed with AST and
its actual helper / ApiController methods are executed in a minimal test harness.
"""
import ast
import copy
import datetime
import hashlib
import json
import os
import tempfile
import threading
import unittest
from pathlib import Path

BUILDER = Path("desktop/build/python/Zzz_54score_Desktop_Builder_V71_Hotfix4_Py315_Diag_R3.py")


def log_stage(*args, **kwargs):
    return None


def load_production_methods():
    source = BUILDER.read_text(encoding="utf-8")
    builder_tree = ast.parse(source, filename=str(BUILDER))
    entry_node = next(
        item.value for item in ast.walk(builder_tree)
        if isinstance(item, ast.Assign)
        and any(isinstance(target, ast.Name) and target.id == "ENTRY_TEMPLATE" for target in item.targets)
    )
    if not isinstance(entry_node, ast.Constant) or not isinstance(entry_node.value, str):
        raise AssertionError("Builder ENTRY_TEMPLATE source is not a literal string")
    tree = ast.parse(entry_node.value, filename=str(BUILDER) + "::ENTRY_TEMPLATE")
    wanted_helpers = {
        "_reject_nonstandard_json_constant",
        "_strict_json_loads",
        "_is_valid_player_save_dict",
        "_normalize_path_str",
        "_now_iso",
        "_is_valid_sha256_hex",
        "_inspect_player_save_file",
        "_atomic_write_verified_bytes",
        "read_migration_state",
        "write_migration_state",
        "evaluate_legacy_migration_status",
        "copy_and_verify_legacy_save",
        "flush_window_saves_before_close",
    }
    helper_nodes = [
        copy.deepcopy(node)
        for node in ast.walk(tree)
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)) and node.name in wanted_helpers
    ]
    api_class = next(
        node for node in ast.walk(tree)
        if isinstance(node, ast.ClassDef) and node.name == "ApiController"
    )
    methods = [
        copy.deepcopy(node)
        for node in api_class.body
        if isinstance(node, ast.FunctionDef) and node.name in {"load_save", "write_save"}
    ]
    if {node.name for node in helper_nodes} != wanted_helpers:
        raise AssertionError("Production save helper functions not found")
    if {node.name for node in methods} != {"load_save", "write_save"}:
        raise AssertionError("Production ApiController save methods not found")
    harness = ast.ClassDef(
        name="Harness", bases=[], keywords=[],
        body=methods, decorator_list=[]
    )
    module = ast.fix_missing_locations(ast.Module(body=helper_nodes + [harness], type_ignores=[]))
    namespace = {
        "json": json, "os": os, "tempfile": tempfile, "threading": threading,
        "datetime": datetime, "hashlib": hashlib,
        "Path": Path, "math": __import__("math"), "log_stage": log_stage,
    }
    exec(compile(module, str(BUILDER), "exec"), namespace)
    return (
        namespace["Harness"],
        namespace["_strict_json_loads"],
        namespace["flush_window_saves_before_close"],
        namespace["_is_valid_player_save_dict"],
        namespace["copy_and_verify_legacy_save"],
        namespace["evaluate_legacy_migration_status"],
    )


Harness, strict_json_loads, flush_window_saves_before_close, is_valid_player_save_dict, copy_and_verify_legacy_save, evaluate_legacy_migration_status = load_production_methods()


class FakeWindow:
    def __init__(self, value=True, callback=True, error=None):
        self.value = value
        self.callback = callback
        self.error = error
        self.script = ""

    def evaluate_js(self, script, callback):
        self.script = script
        if self.error:
            raise self.error
        if self.callback:
            callback(self.value)


class ProductionSaveGuardTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.save_path = self.root / "save.json"
        self.source_path = self.root / "legacy-save.json"
        self.state_path = self.root / "migration-state.json"
        self.api = Harness()
        self.api._save_path = self.save_path
        self.api._save_lock = threading.RLock()

    def tearDown(self):
        self.temp.cleanup()

    def test_strict_parser_rejects_nan_and_infinities(self):
        for token in ("NaN", "Infinity", "-Infinity"):
            with self.subTest(token=token):
                with self.assertRaises(ValueError):
                    strict_json_loads('{"box": {}, "value": ' + token + '}')

    def test_close_flush_accepts_confirmed_success(self):
        window = FakeWindow(value=True)
        self.assertTrue(flush_window_saves_before_close(window, timeout=0.2))
        self.assertIn("__ZZZ54_FLUSH_SAVES", window.script)
        self.assertIn(": false", window.script)
        self.assertNotIn(": true", window.script)

    def test_close_flush_rejects_failed_save(self):
        self.assertFalse(flush_window_saves_before_close(FakeWindow(value=False), timeout=0.2))

    def test_close_flush_rejects_missing_callback(self):
        self.assertFalse(flush_window_saves_before_close(FakeWindow(callback=False), timeout=0.1))

    def test_close_flush_rejects_bridge_exception(self):
        self.assertFalse(flush_window_saves_before_close(FakeWindow(error=RuntimeError("bridge unavailable")), timeout=0.2))

    def test_strict_parser_accepts_standard_json_null(self):
        self.assertIsNone(strict_json_loads('{"box": {}, "value": null}')["value"])

    def test_missing_native_save_is_distinct_from_read_error(self):
        self.assertIsNone(self.api.load_save())

    def test_existing_native_save_reads_exact_content(self):
        payload = '{"version":"v70","box":{"synthetic":{"pct":50}}}'
        self.save_path.write_text(payload, encoding="utf-8")
        self.assertEqual(self.api.load_save(), payload)

    def test_native_read_error_raises_instead_of_returning_empty_save(self):
        self.save_path.mkdir()
        with self.assertRaises(RuntimeError):
            self.api.load_save()

    def test_write_save_rejects_nonstandard_number_without_overwriting(self):
        self.save_path.write_text('{"box":{"keep":true}}', encoding="utf-8")
        self.assertFalse(self.api.write_save('{"box": {}, "value": NaN}'))
        self.assertEqual(self.save_path.read_text(encoding="utf-8"), '{"box":{"keep":true}}')

    def test_write_save_accepts_standard_full_payload(self):
        payload = '{"version":"v70","box":{},"notes":{},"prefs":{}}'
        self.assertTrue(self.api.write_save(payload))
        self.assertEqual(self.save_path.read_text(encoding="utf-8"), payload)

    def test_complete_save_schema_accepts_valid_full_payload(self):
        payload = {
            "version": "v70",
            "savedAt": "2026-12-19T12:00:00.000Z",
            "lang": "zh-TW",
            "box": {"synthetic": {"owned": True, "pct": 85, "m": 2, "w": 1}},
            "notes": {"synthetic": "test"},
            "portraits": {"synthetic": "data:image/png;base64,AAAA"},
            "prefs": {
                "agent": "synthetic", "variantIdx": 0, "raterM": 2, "raterW": 1,
                "raterStage": "extreme", "teamSlots": [
                    {"id": "synthetic", "pct": 85, "m": 2, "w": 1},
                    {"id": "synthetic", "pct": 75, "m": 0, "w": 1},
                    {"id": "synthetic", "pct": 65, "m": 0, "w": 1},
                ],
                "w0ByVariant": {
                    "synthetic::m0": {
                        "tier": "custom",
                        "custom": {"preset": "", "presetName": "Manual", "deltas": {"atk": 25}},
                    }
                },
            },
        }
        self.assertTrue(is_valid_player_save_dict(payload))

    def test_complete_save_schema_rejects_unknown_root_and_version(self):
        self.assertFalse(is_valid_player_save_dict({"box": {}, "unknown": True}))
        self.assertFalse(is_valid_player_save_dict({"version": "v71", "box": {}}))
        self.assertFalse(is_valid_player_save_dict({"version": None, "box": {}}))

    def test_complete_save_schema_rejects_invalid_box_record(self):
        for record in (
            {"pct": float("nan")},
            {"pct": 106},
            {"owned": 1},
            {"m": True},
            {"w": 6},
            {"future": "unknown"},
        ):
            with self.subTest(record=record):
                self.assertFalse(is_valid_player_save_dict({"box": {"synthetic": record}}))

    def test_complete_save_schema_rejects_invalid_sections(self):
        self.assertFalse(is_valid_player_save_dict({"box": {}, "notes": {"synthetic": 3}}))
        self.assertFalse(is_valid_player_save_dict({"box": {}, "portraits": {"synthetic": "not-image"}}))
        self.assertFalse(is_valid_player_save_dict({"box": {}, "prefs": {"raterW": 6}}))
        self.assertFalse(is_valid_player_save_dict({"box": {}, "prefs": {"variantIdx": 1}}))
        self.assertFalse(is_valid_player_save_dict({"box": {}, "prefs": {"teamSlots": []}}))
        self.assertFalse(is_valid_player_save_dict({
            "box": {}, "prefs": {"w0ByVariant": {"::m0": {"tier": "custom"}}},
        }))
        self.assertFalse(is_valid_player_save_dict({
            "box": {}, "prefs": {"w0ByVariant": {
                "synthetic::m0": {"tier": "custom", "custom": {"deltas": {"atk": float("inf")}}}
            }},
        }))

    def test_write_save_rejects_invalid_schema_without_overwriting(self):
        original = '{"version":"v70","box":{"synthetic":{"pct":50}}}'
        self.save_path.write_text(original, encoding="utf-8")
        self.assertFalse(self.api.write_save('{"version":"v70","box":{},"prefs":{"raterW":9}}'))
        self.assertEqual(self.save_path.read_text(encoding="utf-8"), original)

    def test_write_save_rejects_missing_box(self):
        self.assertFalse(self.api.write_save('{"version":"v70"}'))
        self.assertFalse(self.save_path.exists())

    def _write_valid_migration_source(self):
        payload = '{"version":"v70","box":{"synthetic":{"owned":true,"pct":50,"m":0,"w":1}}}'
        self.source_path.write_text(payload, encoding="utf-8")
        return payload

    def test_migration_refuses_existing_destination_without_overwrite(self):
        source = self._write_valid_migration_source()
        original = '{"version":"v70","box":{"keep":{"owned":true,"pct":25}}}'
        self.save_path.write_text(original, encoding="utf-8")
        result = copy_and_verify_legacy_save(self.source_path, self.save_path, overwrite=False)
        self.assertEqual(result["status"], "destination_exists")
        self.assertEqual(self.save_path.read_text(encoding="utf-8"), original)
        self.assertEqual(self.source_path.read_text(encoding="utf-8"), source)

    def test_migration_copies_and_records_verified_hashes(self):
        source = self._write_valid_migration_source()
        result = copy_and_verify_legacy_save(
            self.source_path, self.save_path, overwrite=False, state_path=self.state_path
        )
        self.assertTrue(result["ok"])
        self.assertEqual(self.save_path.read_text(encoding="utf-8"), source)
        status = evaluate_legacy_migration_status(self.source_path, self.save_path, self.state_path)
        self.assertTrue(status["already_migrated_same_source"])
        self.assertFalse(status["destination_hash_mismatch"])

    def test_migration_overwrite_keeps_verified_backup(self):
        self._write_valid_migration_source()
        original = '{"version":"v70","box":{"keep":{"owned":true,"pct":25}}}'
        self.save_path.write_text(original, encoding="utf-8")
        result = copy_and_verify_legacy_save(
            self.source_path, self.save_path, overwrite=True, state_path=self.state_path
        )
        self.assertTrue(result["ok"])
        backup = Path(result["backup_path"])
        self.assertTrue(backup.is_file())
        self.assertEqual(backup.read_text(encoding="utf-8"), original)
        self.assertEqual(result["backup_sha256"], hashlib.sha256(original.encode("utf-8")).hexdigest())

    def test_migration_destination_read_failure_is_reported_without_overwrite(self):
        source = self._write_valid_migration_source()
        self.save_path.mkdir()
        result = copy_and_verify_legacy_save(self.source_path, self.save_path, overwrite=True)
        self.assertEqual(result["status"], "destination_read_failed")
        self.assertTrue(self.source_path.exists())
        self.assertTrue(self.save_path.is_dir())

    def test_migration_backup_failure_is_reported_without_overwrite(self):
        source = self._write_valid_migration_source()
        original = '{"version":"v70","box":{"keep":{"owned":true,"pct":25}}}'
        self.save_path.write_text(original, encoding="utf-8")
        production_globals = copy_and_verify_legacy_save.__globals__
        original_writer = production_globals["_atomic_write_verified_bytes"]

        def fail_backup(target_path, raw_bytes, expected_sha256):
            if ".backup." in Path(target_path).name:
                raise OSError("synthetic backup write failure")
            return original_writer(target_path, raw_bytes, expected_sha256)

        production_globals["_atomic_write_verified_bytes"] = fail_backup
        try:
            result = copy_and_verify_legacy_save(self.source_path, self.save_path, overwrite=True)
        finally:
            production_globals["_atomic_write_verified_bytes"] = original_writer
        self.assertEqual(result["status"], "destination_backup_failed")
        self.assertEqual(self.save_path.read_text(encoding="utf-8"), original)
        self.assertEqual(self.source_path.read_text(encoding="utf-8"), source)
        self.assertTrue(result["destination_preserved"])

    def test_migration_detects_destination_changed_after_recording(self):
        self._write_valid_migration_source()
        self.assertTrue(copy_and_verify_legacy_save(
            self.source_path, self.save_path, overwrite=False, state_path=self.state_path
        )["ok"])
        self.save_path.write_text('{"version":"v70","box":{"changed":{}}}', encoding="utf-8")
        status = evaluate_legacy_migration_status(self.source_path, self.save_path, self.state_path)
        self.assertFalse(status["already_migrated_same_source"])
        self.assertTrue(status["destination_hash_mismatch"])

    def test_migration_state_failure_reports_copy_without_deleting_source(self):
        source = self._write_valid_migration_source()
        blocker = self.root / "not-a-directory"
        blocker.write_text("block", encoding="utf-8")
        result = copy_and_verify_legacy_save(
            self.source_path, self.save_path, overwrite=False,
            state_path=blocker / "migration-state.json"
        )
        self.assertEqual(result["status"], "copied_but_state_write_failed")
        self.assertTrue(result["copy_ok"])
        self.assertEqual(self.save_path.read_text(encoding="utf-8"), source)
        self.assertTrue(self.source_path.exists())


if __name__ == "__main__":
    unittest.main(verbosity=2)
