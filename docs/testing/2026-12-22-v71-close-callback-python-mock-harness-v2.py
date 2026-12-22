"""Isolated Python mock tests for the existing pywebview close-flush callback contract.

This file deliberately does not import or execute the production Builder. The helper
below is copied from the inspected source so the tests can characterize its behavior
without importing Windows/pywebview dependencies or touching player data.
"""
import threading
import time
import unittest


def flush_window_saves_before_close(window, timeout=12.0):
    """Exact helper body from the inspected Builder source."""
    completed = threading.Event()
    result = {"ok": False, "error": ""}

    def on_flush_complete(value):
        result["ok"] = value is True
        completed.set()

    try:
        window.evaluate_js(
            "window.__ZZZ54_FLUSH_SAVES ? window.__ZZZ54_FLUSH_SAVES() : false",
            on_flush_complete,
        )
    except Exception as exc:
        result["error"] = repr(exc)
        return False

    if not completed.wait(max(0.1, float(timeout))):
        result["error"] = "flush callback timed out"
        return False
    return result["ok"]


class DeferredWindow:
    def __init__(self, mode="defer"):
        self.mode = mode
        self.callbacks = []
        self.calls = 0

    def evaluate_js(self, script, callback):
        self.calls += 1
        self.callbacks.append(callback)
        if self.mode == "raise":
            raise RuntimeError("evaluate_js failed")
        if self.mode == "true":
            callback(True)
        elif self.mode == "false":
            callback(False)
        elif self.mode == "double_true_false":
            callback(True)
            callback(False)
        elif self.mode == "double_false_true":
            callback(False)
            callback(True)

    def complete(self, index, value):
        self.callbacks[index](value)


class ClosingModel:
    """Exact control-flow shape of _on_closing, with logs omitted."""
    def __init__(self, loaded, window, timeout=0.1):
        self.diag_state = {"loaded": loaded}
        self.window = window
        self.timeout = timeout

    def on_closing(self):
        if not self.diag_state["loaded"]:
            return True
        flush_ok = flush_window_saves_before_close(self.window, timeout=self.timeout)
        if not flush_ok:
            return False
        return True


class CloseFlushCallbackTests(unittest.TestCase):
    def test_callback_true_before_timeout_allows_close(self):
        self.assertTrue(flush_window_saves_before_close(DeferredWindow("true"), 0.1))

    def test_callback_false_blocks_close(self):
        self.assertFalse(flush_window_saves_before_close(DeferredWindow("false"), 0.1))

    def test_callback_absent_times_out_and_blocks_close(self):
        self.assertFalse(flush_window_saves_before_close(DeferredWindow(), 0.1))

    def test_late_callback_after_timeout_does_not_change_returned_result(self):
        window = DeferredWindow()
        returned = flush_window_saves_before_close(window, 0.1)
        self.assertFalse(returned)
        window.complete(0, True)
        self.assertFalse(returned)

    def test_callback_after_timeout_is_still_callable(self):
        window = DeferredWindow()
        self.assertFalse(flush_window_saves_before_close(window, 0.1))
        window.complete(0, True)
        self.assertEqual(window.calls, 1)

    def test_duplicate_callback_synchronous_last_value_wins_before_wait(self):
        self.assertFalse(flush_window_saves_before_close(DeferredWindow("double_true_false"), 0.1))
        self.assertTrue(flush_window_saves_before_close(DeferredWindow("double_false_true"), 0.1))

    def test_duplicate_close_invocation_starts_two_independent_evaluations(self):
        window = DeferredWindow("true")
        closing = ClosingModel(True, window)
        self.assertTrue(closing.on_closing())
        self.assertTrue(closing.on_closing())
        self.assertEqual(window.calls, 2)

    def test_loaded_false_bypasses_flush_entirely(self):
        window = DeferredWindow()
        self.assertTrue(ClosingModel(False, window).on_closing())
        self.assertEqual(window.calls, 0)

    def test_evaluate_js_exception_blocks_close(self):
        self.assertFalse(flush_window_saves_before_close(DeferredWindow("raise"), 0.1))

    def test_concurrent_invocations_have_separate_callbacks_and_events(self):
        window = DeferredWindow()
        results = []
        threads = [
            threading.Thread(target=lambda: results.append(
                flush_window_saves_before_close(window, 0.5)
            )) for _ in range(2)
        ]
        for thread in threads:
            thread.start()
        deadline = time.monotonic() + 1.0
        while len(window.callbacks) < 2 and time.monotonic() < deadline:
            time.sleep(0.001)
        self.assertEqual(len(window.callbacks), 2)
        window.complete(0, True)
        window.complete(1, False)
        for thread in threads:
            thread.join(1.0)
        self.assertEqual(sorted(results), [False, True])

    def test_timeout_is_clamped_to_at_least_100ms(self):
        started = time.monotonic()
        self.assertFalse(flush_window_saves_before_close(DeferredWindow(), 0))
        self.assertGreaterEqual(time.monotonic() - started, 0.09)


if __name__ == "__main__":
    unittest.main(verbosity=2)
