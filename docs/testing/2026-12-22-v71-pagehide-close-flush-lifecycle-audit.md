# v71 pagehide／pywebview close flush lifecycle 靜態稽核

- 日期：2026-12-22（台灣時間 UTC+8）
- 性質：唯讀 source inspection + Node static assertions；不是瀏覽器或 Windows 實機測試。
- Product HTML Blob：d9d9f0b2b5c823fb6245699c5b11b8407ae82dee
- Builder Blob：a54a223f6728a0a89d06b3b97fec646f521b13e6

## HTML lifecycle

1. HTML exports `flushPendingSaves` as `window.__ZZZ54_FLUSH_SAVES`.
2. The flush function awaits `desktopDiskSaveChain` and `linkedFileSaveChain`, catches rejection as false, and then returns the conjunction of shared `desktopDiskSaveLastOk` and `linkedFileSaveLastOk` flags.
3. The only page lifecycle hook found in the product HTML is `pagehide`. It calls `flushPendingSaves().catch(() => {})`; it does not await or otherwise expose completion to the browser lifecycle.
4. No `beforeunload` or `visibilitychange` event handler was found in the product HTML.
5. Therefore the pagehide call is best-effort invocation, not a close barrier. Static inspection cannot establish whether any queued async work finishes before the page or WebView is destroyed.

## Python / pywebview close lifecycle

1. `flush_window_saves_before_close(window, timeout=12.0)` calls the HTML flush API via `window.evaluate_js(..., on_flush_complete)`.
2. The callback accepts success only when `value is True`; a threading.Event communicates callback completion to the closing thread.
3. `completed.wait(max(0.1, float(timeout)))` applies the Python-side callback wait. On timeout it returns false to the caller. This does not cancel the JavaScript flush Promise or any underlying Native／Linked operation.
4. `_on_closing()` calls the helper with timeout 12.0. If the page is not yet marked loaded, current code returns True without running the flush helper. If flush is not confirmed, it logs EVENT_CLOSE_FLUSH_BLOCKED and returns False; after confirmed true it logs EVENT_CLOSE_FLUSH_OK and returns True.
5. The 12-second value is a Python callback wait/close gate, not an internal deadline or cancellation guarantee for HTML flush.

## Key distinction

- Browser pagehide: fire-and-forget, errors swallowed, no completion gate.
- pywebview closing event: callback-based wait and close cancellation on false/timeout, except the not-loaded early-return path.
- Python timeout does not cancel JavaScript or guarantee the underlying write has stopped. If close is cancelled, pending JS work may still be running; if a later close event occurs, another flush call may be made. This is a static control-flow observation, not a measured runtime race.
- A successful callback only reports the current HTML flush Boolean; the 7-5 findings still apply: Browser localStorage is not included in flush destination accounting, and shared last-ok flags may be stale.

## Verification boundaries

- No product source was modified.
- No save format or formal policy was changed.
- No real Chromium, pywebview, WebView2, Windows filesystem, browser localStorage, Native bridge, or File System Access API test was run.
- No claim is made that the 12-second close wait was measured on a real desktop runtime.
- WP-15／18／21／24 policies remain unapproved; this audit does not select them.

## Static test plan

The companion harness checks 15 source invariants: exported flush API; Native and Linked awaits; rejection behavior; shared last-ok return; pagehide invocation and fire-and-forget semantics; absence of beforeunload／visibilitychange hooks; Python callback invocation, timeout, strict true acceptance; close cancellation/success; and not-loaded early bypass.
