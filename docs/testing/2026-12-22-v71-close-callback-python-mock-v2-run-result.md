# v71 close callback timing mock v2｜GPT-6 7-14｜2026-12-22

## Baseline and source review
- Repository: `SRVSZiwei/zzz-54score-aitoai`
- Branch: `audit/w0-rupture-delta-continuation-2026-12-21`
- Baseline before this turn: `48f0890aa146333d8300e2fac4528c59f86ca80e`
- main HEAD: `8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- Product HTML Blob: `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee`
- Builder Blob: `a54a223f6728a0a89d06b3b97fec646f521b13e6`
- Read actual `flush_window_saves_before_close()`, `_on_closing()`, and the event registration `window.events.closing += _on_closing` before expanding the mock.
- Related historical audit F-231 was reviewed; no product change was made.

## Added test assets
1. `docs/testing/2026-12-22-v71-close-callback-python-mock-harness-v2.py`
   - Blob SHA: `ea919644adc52fb00e92e7bebfd05f4e40d6c632`
   - 8,955 chars; 16 unittest cases (11 prior cases plus 5 timing/interleaving cases).
2. `.github/workflows/v71-close-callback-python-mock-v2.yml`
   - Blob SHA: `02583b4dd2e0487140c48c71a57daba0abcec0df`

## GitHub Actions
- Run ID: `51058717701`
- URL: https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51058717701
- Job ID: `157649153006`
- Head SHA: `bf19dde8abe2b5f16b871881a20d2ad30656dd75`
- Conclusion: success.
- Runtime: CPython 3.12.16 / Ubuntu 26.04.
- Result: 16 tests passed, 0 failed; log says `Ran 16 tests in 0.645s` and `OK`.
- Artifact ID: `17547800698`
- Artifact size: 677 bytes.
- Artifact digest: `sha256:b8c2f38006153abcfe1137d9a37c7e0e708b352765bb06ea14645dbfc08304ca`.

## Findings
- A late callback from close attempt A does not signal close attempt B's Event. Each helper invocation has its own Event and closure-captured result dictionary.
- Two close attempts can overlap and complete in reverse order; each independently returns according to its own callback.
- A first close attempt can time out, then a second attempt can succeed; the first attempt's later callback does not turn the second attempt successful or complete it.
- When loaded is false, that invocation returns True without flush. A later loaded=true state only affects later close invocations; it does not retroactively alter the earlier return.
- Changing loaded while a flush is already in flight does not cancel or otherwise alter that in-flight helper call.
- These results characterize the copied Python control flow and Event isolation only. They do not prove pywebview event dispatch ordering, thread affinity, callback delivery guarantees, or whether a particular backend serializes/re-enters closing handlers.

## Evidence boundary / unchanged items
- This is a Python mock on GitHub Actions, not Windows/pywebview/WebView2/Chromium/Native bridge or physical-disk testing.
- No product HTML, Builder, BAT, EXE, v70 FIX8, player data, save format, main branch, or Google Sites content was changed.
- No merge or deployment.
- No WP-15 / WP-18 / WP-21 / WP-24 policy was approved or modified.
- Before any actual online or Windows/pywebview test, follow D-026: hand off 1–2 to Gemini Hydrogen and notify the project owner.
