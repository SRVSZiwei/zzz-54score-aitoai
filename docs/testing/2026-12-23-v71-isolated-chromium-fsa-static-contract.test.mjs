import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const productPath = path.join(root, 'shared/app/ZZZ54Score_v70_Source.html');
const runnerPath = path.join(root, 'docs/testing/run-v71-isolated-chromium-fsa.py');
const product = fs.readFileSync(productPath, 'utf8');
const runner = fs.readFileSync(runnerPath, 'utf8');

test('runner is pinned to the exact audited product HTML blob', () => {
  const match = runner.match(/EXPECTED_PRODUCT_BLOB_SHA1\s*=\s*"([0-9a-f]{40})"/);
  assert.ok(match, 'runner must pin a Git blob SHA-1');
  assert.equal(match[1], 'd9d9f0b2b5c823fb6245699c5b11b8407ae82dee');
});

test('synthetic fixture matches the production full-payload envelope', () => {
  assert.match(runner, /"version":\s*"v70"/);
  assert.match(runner, /"lang":\s*"zh-TW"/);
  assert.match(runner, /"box":\s*\{"miyabi":\s*\{"owned":\s*True,\s*"pct":\s*80,\s*"m":\s*0,\s*"w":\s*1\}\}/);
  assert.match(runner, /"notes":\s*\{\}/);
  assert.match(runner, /"portraits":\s*\{\}/);
  assert.match(runner, /"prefs":\s*\{\}/);

  assert.match(product, /const allowed = new Set\(\['version', 'savedAt', 'lang', 'box', 'notes', 'portraits', 'prefs'\]\)/);
  assert.match(product, /rawObj\.version !== 'v70'/);
  assert.match(product, /function isValidBoxData\(rawObj\)/);
  assert.match(product, /const allowedFields = new Set\(\['owned', 'pct', 'm', 'w'\]\)/);
  assert.match(product, /\bmiyabi\s*:\s*\{/);
});

test('real linked-bind callback validates and stages before activating the handle', () => {
  const start = product.indexOf("document.getElementById('btn-bind-local-save')?.addEventListener");
  assert.notEqual(start, -1, 'production linked-bind callback must exist');
  const end = product.indexOf("\n    });", start);
  assert.notEqual(end, -1, 'production linked-bind callback must terminate');
  const callback = product.slice(start, end);

  assert.match(callback, /window\.showSaveFilePicker/);
  assert.match(callback, /await handle\.getFile\(\)/);
  assert.match(callback, /await f\.text\(\)/);
  assert.match(callback, /isValidDesktopPayload\(parsed\)/);
  assert.match(callback, /confirm\(/, 'blank-file initialization requires explicit confirmation');
  assert.ok(callback.indexOf('linkedFileHandle = handle;') > callback.indexOf('finally {'),
    'handle activation must follow the staged restore block');
  assert.match(callback, /saveStorage\(\)/);
});

test('linked write awaits createWritable, write and close', () => {
  const start = product.indexOf('function queueLinkedFileWrite(');
  assert.notEqual(start, -1);
  const end = product.indexOf('\n    async function flushPendingSaves()', start);
  assert.notEqual(end, -1);
  const writer = product.slice(start, end);
  assert.match(writer, /await targetHandle\.createWritable\(\)/);
  assert.match(writer, /await writable\.write\(payloadStr\)/);
  assert.match(writer, /await writable\.close\(\)/);
});

test('runner creates isolated temporary workspace and a dedicated Chromium profile', () => {
  assert.match(runner, /tempfile\.mkdtemp\(prefix="zzz54score-v71-chromium-fsa-"\)/);
  assert.match(runner, /profile = root \/ "isolated-browser-profile"/);
  assert.match(runner, /--user-data-dir=\{profile\}/);
  assert.match(runner, /QuietServer\(\("127\.0\.0\.1", 0\), partial/);
  assert.match(runner, /EXPECTED_PRODUCT_BLOB_SHA1/);
  assert.match(runner, /workspace_retained_for_manual_review": True/);
  assert.doesNotMatch(runner, /Default\\User Data|Google\\Chrome\\User Data/,
    'runner must not target a normal browser profile');
});

test('runner creates a manual record for browser preflight and operator observations', () => {
  assert.match(runner, /manual_record_path = root \/ "manual-observation\.md"/);
  assert.match(runner, /Secure context：/);
  assert.match(runner, /showSaveFilePicker：/);
  assert.match(runner, /showOpenFilePicker：/);
  assert.match(runner, /第一次開啟檔案選擇器後取消/);
  assert.match(runner, /取消後檔案 SHA 未變/);
  assert.match(runner, /產品介面顯示綁定成功/);
  assert.match(runner, /等待寫入及 close 後，檔案 SHA 有變化/);
  assert.match(runner, /最終檔案可解析為 JSON/);
  assert.match(runner, /不要貼上 JSON 內容、角色清單、notes、portraits/);
  assert.match(runner, /人工觀察紀錄：\{manual_record_path\}/);
});

test('runner observation output is metadata-only and does not serialize fixture payload', () => {
  assert.match(runner, /"manual_observation_file": manual_record_path\.name/);
  assert.match(runner, /"fixture_initial_sha256"/);
  assert.match(runner, /"fixture_final_sha256"/);
  assert.match(runner, /"fixture_final_valid_json_object"/);
  assert.match(runner, /"fixture_final_box_keys_exactly_synthetic_miyabi"/);
  assert.match(runner, /"fixture_final_notes_empty"/);
  assert.match(runner, /"fixture_final_portraits_empty"/);
  assert.match(runner, /"fixture_final_top_level_keys_allowed"/);
  assert.match(runner, /"observed_changes"/);
  assert.doesNotMatch(runner, /"fixture_payload"\s*:/);
  assert.doesNotMatch(runner, /"player_data"\s*:/);
});

test('Windows launcher preserves runner failure status instead of printing a success message', () => {
  const launcherPath = path.join(root, 'docs/testing/run-v71-isolated-chromium-fsa.bat');
  const launcher = fs.readFileSync(launcherPath, 'utf8');
  assert.match(launcher, /set "RUN_RESULT=%ERRORLEVEL%"/);
  assert.match(launcher, /if not "%RUN_RESULT%"=="0"/);
  assert.match(launcher, /exit \/b %RUN_RESULT%/);
  assert.match(launcher, /exit \/b 0/);
  assert.ok(launcher.includes('ZZZ54SCORE_LAUNCHED_BY_BAT=1'));
  assert.ok(launcher.indexOf('隔離 Chromium 測試準備器失敗') < launcher.indexOf('測試工具已結束'));
  assert.ok(launcher.includes('這不代表 CR-01～CR-05 通過。'));
});

test('Windows launcher rejects Python versions older than 3.10 before running the runner', () => {
  const launcherPath = path.join(root, 'docs/testing/run-v71-isolated-chromium-fsa.bat');
  const launcher = fs.readFileSync(launcherPath, 'utf8');
  assert.match(launcher, /sys\.version_info < \(3, 10\)/);
  assert.match(launcher, /Python 3\.10 或更新版本/);
  assert.match(launcher, /:python_version_error/);
});


test('runner keeps unexpected launch errors visible when started by double-click', () => {
  assert.ok(runner.includes('def launch_browser('));
  assert.ok(runner.includes('browser = launch_browser(command, root, server, browser_exe)'));
  assert.ok(runner.includes('launcher-error.txt'));
  assert.ok(runner.includes('隔離 Chromium 測試工具發生未預期錯誤'));
  assert.ok(runner.includes('input("測試工具未正常啟動'));
  assert.ok(runner.includes('def pause_for_direct_python_failure(exit_code: int)'));
  assert.ok(runner.includes('pause_for_direct_python_failure(exit_code)'));
  assert.ok(runner.includes('or os.environ.get("ZZZ54SCORE_LAUNCHED_BY_BAT")'));
  assert.ok(runner.includes('exit_code == 0'));
  assert.ok(runner.includes('raise SystemExit(1)'));
});


test('preflight explicitly distinguishes the v71 test branch from the v70 product UI', () => {
  assert.ok(runner.includes('本次是 v71 保存功能測試；開啟的產品主程式仍是 ZZZ 3.4（v70）'));
});


test('preflight launch link names the actual v70 product HTML', () => {
  assert.ok(runner.includes('開啟本次隔離的 v70 產品主程式（v71 保存功能測試）'));
});
