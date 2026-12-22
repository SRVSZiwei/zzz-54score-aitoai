# v71 Python close callback mock audit｜GPT-6 7-13｜2026-12-22

## Scope and source baseline
- Repository: `SRVSZiwei/zzz-54score-aitoai`
- Branch: `audit/w0-rupture-delta-continuation-2026-12-21`
- Tested checkout / branch HEAD: `d318e002c681cc905e2454cb6a0c8408fe9e317c`
- main HEAD: `8f1a43d76c5a8be6b35e49719de00e7ff359b645`
- Compare: diverged; ahead 689 / behind 2.
- Product HTML Blob: `d9d9f0b2b5c823fb6245699c5b11b8407ae82dee` (not modified).
- Builder Blob: `a54a223f6728a0a89d06b3b97fec646f521b13e6` (not modified).
- The tested helper and _on_closing control flow were read from the Builder source before writing the harness.

## Artifacts added
1. `docs/testing/2026-12-22-v71-close-callback-python-mock-harness.py`
   - Blob SHA: `f143563739f2f04c81bdb267dc339bed2e1cbc67`
   - 5,294 characters; 11 unittest cases.
2. `.github/workflows/v71-close-callback-python-mock.yml`
   - Blob SHA: `ad638604dfb39a80ec25eab510f676344a230380`
   - Python 3.12 isolated mock test workflow.

## GitHub Actions result
- Run ID: `51057773232`
- URL: https://github.com/SRVSZiwei/zzz-54score-aitoai/actions/runs/51057773232
- Job ID: `157645982034` (`python-close-callback-mock`)
- Head SHA: `d318e002c681cc905e2454cb6a0c8408fe9e317c`
- Conclusion: success.
- Python: CPython 3.12.16 on Ubuntu 26.04.
- Test result: 11 tests, all passed, 0 failed.
- Artifact ID: `17546188951`
- Artifact size: 530 bytes.
- Artifact digest: `sha256:78068aee8fda8f79ebe96a8bd7f9521be0721076d40c7f156b1730495862b1c8`
- Job log confirms all 11 named tests and final `OK`.

## Findings from the existing callback design
- The helper creates a fresh `threading.Event` and result dictionary for each invocation; there is no `Event.clear()` call or shared Event between invocations. A clear/set race on a reused Event is therefore not present in this helper's current structure.
- Callback timeout returns False and blocks that close attempt, but does not cancel the JavaScript flush Promise or underlying native/linked operation.
- A late callback can still execute after timeout and set its now-unobserved Event/result. It does not retroactively change the already-returned False.
- There is no single-shot guard in `on_flush_complete`. If multiple callbacks arrive before the waiting thread resumes, the last value written to `result["ok"]` determines the return value; the harness reproduced both True→False and False→True orderings synchronously. If callbacks arrive on separate scheduling turns, the exact winner depends on timing.
- Each duplicate or concurrent `_on_closing` invocation starts its own independent `evaluate_js` call and Event. No close-in-progress lock or deduplication exists in the inspected code.
- If `diag_state["loaded"]` is False, `_on_closing` returns True without invoking the flush helper.
- `evaluate_js` raising an exception returns False and blocks close.
- The timeout argument is clamped to at least 0.1 seconds.

## Evidence boundary
- This is an isolated Python mock characterization of copied helper/control-flow source, not execution of the production Builder module.
- It is not a pywebview, Windows, Chromium, WebView2, Native bridge, filesystem, physical-disk, or player-save test.
- No product HTML, Builder, BAT, EXE, v70 FIX8, save format, player data, main branch, or Google Sites content was changed.
- No formal WP-15 / WP-18 / WP-21 / WP-24 policy was approved or changed.
- No merge or deployment occurred.

## Follow-up risks to evaluate without changing policy
- Consider whether a per-close invocation identity or callback single-shot guard should be proposed; do not implement without approval.
- Consider how to prevent concurrent closing callbacks from launching redundant flushes; do not assume pywebview's event serialization without a real environment test.
- Late callback behavior is currently harmless to the completed Python return value, but the underlying JS operation may still continue after the close attempt was cancelled.
- Before any real online or Windows/pywebview test, follow D-026: hand off 1–2 to Gemini Hydrogen and notify the project owner.
