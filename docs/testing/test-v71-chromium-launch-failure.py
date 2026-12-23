import contextlib
import importlib.util
import io
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

RUNNER = Path(__file__).with_name("run-v71-isolated-chromium-fsa.py")
SPEC = importlib.util.spec_from_file_location("isolated_chromium_runner", RUNNER)
MODULE = importlib.util.module_from_spec(SPEC)
assert SPEC is not None and SPEC.loader is not None
SPEC.loader.exec_module(MODULE)


class FakeServer:
    def __init__(self):
        self.shutdown_called = False
        self.close_called = False

    def shutdown(self):
        self.shutdown_called = True

    def server_close(self):
        self.close_called = True


class FakeTTY:
    def isatty(self):
        return True


class LaunchBrowserFailureTests(unittest.TestCase):
    """Exercise normal launch, launch failure, and direct-Python error visibility."""

    def test_nonzero_direct_python_exit_waits_but_bat_and_success_do_not(self):
        with patch.object(MODULE.sys, "stdin", FakeTTY()):
            with patch("builtins.input") as input_fn:
                MODULE.pause_for_direct_python_failure(4)
                input_fn.assert_called_once()
                input_fn.reset_mock()
                with patch.dict(MODULE.os.environ, {"ZZZ54SCORE_LAUNCHED_BY_BAT": "1"}):
                    MODULE.pause_for_direct_python_failure(4)
                input_fn.assert_not_called()
                MODULE.pause_for_direct_python_failure(0)
                input_fn.assert_not_called()
    def test_successful_popen_returns_process_without_closing_server(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            server = FakeServer()
            sentinel = object()
            with patch.object(MODULE.subprocess, "Popen", return_value=sentinel) as popen:
                result = MODULE.launch_browser(["fake-chrome", "--new-window"], root, server, Path("fake-chrome"))
            self.assertIs(result, sentinel)
            popen.assert_called_once()
            self.assertFalse(server.shutdown_called)
            self.assertFalse(server.close_called)
            self.assertFalse((root / "launcher-error.txt").exists())

    def test_failed_popen_writes_diagnostic_and_closes_local_server(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            server = FakeServer()
            browser = Path("/fake/chrome")
            output = io.StringIO()
            with patch.object(MODULE.subprocess, "Popen", side_effect=OSError("simulated launch failure")):
                with contextlib.redirect_stdout(output):
                    with self.assertRaisesRegex(RuntimeError, "Chromium 啟動失敗"):
                        MODULE.launch_browser([str(browser), "--version"], root, server, browser)

            diagnostic = root / "launcher-error.txt"
            self.assertTrue(diagnostic.is_file())
            content = diagnostic.read_text(encoding="utf-8")
            self.assertIn("瀏覽器啟動失敗", content)
            self.assertIn(str(browser), content)
            self.assertIn("OSError", content)
            self.assertIn("simulated launch failure", content)
            self.assertEqual(content.splitlines()[0], "瀏覽器啟動失敗")
            self.assertIn("\n執行檔：", content)
            self.assertIn("\n錯誤類型：OSError", content)
            self.assertIn("\n錯誤內容：simulated launch failure", content)
            self.assertTrue(server.shutdown_called)
            self.assertTrue(server.close_called)
            self.assertIn("錯誤紀錄：", output.getvalue())


if __name__ == "__main__":
    unittest.main()
