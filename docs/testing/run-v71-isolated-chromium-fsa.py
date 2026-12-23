#!/usr/bin/env python3
"""Prepare an isolated Chromium profile and synthetic fixture for v71 FSA testing.

No third-party packages are required. This script does not read player files.
The operator must manually select ONLY the generated fixture in the app picker.
"""
from __future__ import annotations

import hashlib
import json
import os
import platform
import shutil
import socket
import subprocess
import sys
import tempfile
import threading
import time
from datetime import datetime, timezone, timedelta
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

EXPECTED_PRODUCT_BLOB_SHA1 = "d9d9f0b2b5c823fb6245699c5b11b8407ae82dee"
FIXTURE_NAME = "zzz54score-chromium-fixture.json"


def now_taipei() -> str:
    return datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds")


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def git_blob_sha1(path: Path) -> str:
    data = path.read_bytes()
    return hashlib.sha1(b"blob " + str(len(data)).encode("ascii") + b"\0" + data).hexdigest()


def find_chromium() -> Path | None:
    candidates: list[Path] = []
    if os.name == "nt":
        roots = [
            Path(os.environ.get("PROGRAMFILES", r"C:\Program Files")),
            Path(os.environ.get("PROGRAMFILES(X86)", r"C:\Program Files (x86)")),
            Path(os.environ.get("LOCALAPPDATA", "")),
        ]
        relative = [
            Path("Google/Chrome/Application/chrome.exe"),
            Path("Microsoft/Edge/Application/msedge.exe"),
            Path("Chromium/Application/chrome.exe"),
        ]
        candidates.extend(root / item for root in roots for item in relative)
    elif sys.platform == "darwin":
        candidates.extend([
            Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"),
            Path("/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"),
            Path("/Applications/Chromium.app/Contents/MacOS/Chromium"),
        ])
    else:
        for name in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge"):
            found = shutil.which(name)
            if found:
                candidates.append(Path(found))
    for name in ("chrome", "chromium", "chromium-browser", "msedge"):
        found = shutil.which(name)
        if found:
            candidates.append(Path(found))
    for candidate in candidates:
        if candidate.is_file():
            return candidate.resolve()
    return None


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, _format: str, *_args: object) -> None:
        return


def launch_browser(
    command: list[str],
    root: Path,
    server: ThreadingHTTPServer,
    browser_exe: Path,
) -> subprocess.Popen:
    try:
        return subprocess.Popen(command, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except Exception as exc:
        server.shutdown()
        server.server_close()
        diagnostic = root / "launcher-error.txt"
        diagnostic.write_text(
            f"瀏覽器啟動失敗\n執行檔：{browser_exe}\n錯誤類型：{type(exc).__name__}\n錯誤內容：{exc}\n",
            encoding="utf-8",
        )
        print("ERROR：已找到瀏覽器，但無法啟動隔離視窗。")
        print(f"瀏覽器執行檔：{browser_exe}")
        print(f"錯誤紀錄：{diagnostic}")
        raise RuntimeError(f"Chromium 啟動失敗：{type(exc).__name__}: {exc}") from exc


def pause_for_direct_python_failure(exit_code: int) -> None:
    if (
        exit_code == 0
        or os.environ.get("ZZZ54SCORE_LAUNCHED_BY_BAT")
        or sys.stdin is None
        or not sys.stdin.isatty()
    ):
        return
    try:
        input("測試工具未正常啟動；請先記下畫面錯誤，再按 Enter 關閉...")
    except EOFError:
        pass


def main() -> int:
    repo_root = Path(__file__).resolve().parents[2]
    product = repo_root / "shared" / "app" / "ZZZ54Score_v70_Source.html"
    if not product.is_file():
        print("ERROR: 找不到唯一產品主程式；請從 repository checkout 執行。")
        return 2

    actual_blob = git_blob_sha1(product)
    if actual_blob != EXPECTED_PRODUCT_BLOB_SHA1:
        print("ERROR: 產品 HTML Git Blob SHA 與本測試規格基線不同。")
        print(f"expected={EXPECTED_PRODUCT_BLOB_SHA1}")
        print(f"actual={actual_blob}")
        print("停止測試；請先重新核對 branch 與正式決策。")
        return 3

    browser_exe = find_chromium()
    if browser_exe is None:
        print("ERROR: 找不到 Chrome／Chromium／Edge 執行檔。未啟動任何瀏覽器。")
        return 4

    root = Path(tempfile.mkdtemp(prefix="zzz54score-v71-chromium-fsa-"))
    web_root = root / "www"
    profile = root / "isolated-browser-profile"
    web_root.mkdir()
    profile.mkdir()
    app_copy = web_root / "app.html"
    shutil.copy2(product, app_copy)

    fixture = {
        "version": "v70",
        "savedAt": "2026-12-23T00:00:00.000Z",
        "lang": "zh-TW",
        "box": {"miyabi": {"owned": True, "pct": 80, "m": 0, "w": 1}},
        "notes": {},
        "portraits": {},
        "prefs": {},
    }
    fixture_path = web_root / FIXTURE_NAME
    fixture_path.write_text(json.dumps(fixture, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    initial_sha = sha256_file(fixture_path)
    product_sha256 = sha256_file(app_copy)

    preflight = """<!doctype html>
<html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>ZZZ 54 Score｜隔離 Chromium 測試前檢</title>
<style>body{font:16px system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 18px;line-height:1.6}
h1{font-size:1.35rem}li{margin:.5em 0}.ok{color:#087443}.bad{color:#b42318}
code{overflow-wrap:anywhere}a{display:inline-block;margin:18px 0;padding:12px 16px;border:1px solid;border-radius:8px}
small{color:#666}</style>
<h1>ZZZ 54 Score｜隔離 Chromium 測試前檢</h1>
<p><strong>版本辨識：</strong>本次是 v71 保存功能測試；開啟的產品主程式仍是 ZZZ 3.4（v70）。v71 是測試工作分支，不代表產品畫面已升版。</p>
<p>此頁只檢查瀏覽器能力，不會讀取玩家檔案。</p>
<ul>
<li>瀏覽器：<code id="ua"></code></li>
<li>Secure context：<strong id="secure"></strong></li>
<li>showSaveFilePicker：<strong id="save"></strong></li>
<li>showOpenFilePicker：<strong id="open"></strong></li>
<li>隔離 profile localStorage：<strong id="storage"></strong></li>
</ul>
<p>只有 Secure context 與 showSaveFilePicker 都顯示 true／可用，才可繼續。</p>
<a href="/app.html" id="launch">開啟本次隔離的 v70 產品主程式（v71 保存功能測試）</a>
<p><small>測試時只選取 runner 建立的 zzz54score-chromium-fixture.json。</small></p>
<script>
document.getElementById('ua').textContent=navigator.userAgent;
const put=(id,ok,yes,no)=>{const e=document.getElementById(id);e.textContent=ok?yes:no;e.className=ok?'ok':'bad';};
put('secure',window.isSecureContext,'true','false');
put('save',typeof window.showSaveFilePicker==='function','可用','不可用');
put('open',typeof window.showOpenFilePicker==='function','可用','不可用');
let storageOK=false;try{const k='zzz54score-fsa-preflight';localStorage.setItem(k,'1');localStorage.removeItem(k);storageOK=true;}catch(e){}
put('storage',storageOK,'可用','不可用');
</script></html>"""
    (web_root / "index.html").write_text(preflight, encoding="utf-8")

    class QuietServer(ThreadingHTTPServer):
        daemon_threads = True

    server = QuietServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(web_root)))
    port = server.server_address[1]
    server_thread = threading.Thread(target=server.serve_forever, daemon=True)
    server_thread.start()

    version_result = subprocess.run(
        [str(browser_exe), "--version"], capture_output=True, text=True, timeout=15
    )
    browser_version = (version_result.stdout or version_result.stderr).strip()[:300]

    manual_record_path = root / "manual-observation.md"
    manual_record = f"""# 隔離 Chromium 實機觀察紀錄

- 記錄時間（台灣時間）：{now_taipei()}
- 作業系統：{platform.platform()}
- 瀏覽器：{browser_version or browser_exe.name}
- 產品 Git Blob SHA-1：{actual_blob}
- 產品複本 SHA-256：{product_sha256}
- 合成測試檔案：{FIXTURE_NAME}

## 瀏覽器前檢結果

請照隔離瀏覽器前檢頁面實際顯示勾選，不要推測。

- Secure context： [ ] true  [ ] false  [ ] 未能確認
- showSaveFilePicker： [ ] 可用  [ ] 不可用  [ ] 未能確認
- showOpenFilePicker： [ ] 可用  [ ] 不可用  [ ] 未能確認
- 隔離 profile localStorage： [ ] 可用  [ ] 不可用  [ ] 未能確認

## 操作觀察

- 開啟前檢頁： [ ] 正常  [ ] 異常
- 開啟產品頁： [ ] 正常  [ ] 異常
- 第一次開啟檔案選擇器後取消： [ ] 已取消  [ ] 無法操作
- 取消後檔案 SHA 未變、介面未顯示已綁定： [ ] 確認  [ ] 不符合  [ ] 未觀察
- 再次開啟檔案選擇器，只選取上述合成測試檔案： [ ] 已選取  [ ] 未選取
- 產品介面顯示綁定成功： [ ] 是  [ ] 否  [ ] 未觀察
- 等待寫入及 close 後，檔案 SHA 有變化： [ ] 是  [ ] 否  [ ] 未觀察
- 最終檔案可解析為 JSON： [ ] 是  [ ] 否  [ ] 未觀察
- 關閉產品頁後，測試檔案仍可讀： [ ] 是  [ ] 否  [ ] 未觀察

## 異常與補充

只描述畫面結果、錯誤類型及操作是否完成。不要貼上 JSON 內容、角色清單、notes、portraits 或任何玩家資料。

- 異常描述：
- 是否保留瀏覽器畫面／錯誤訊息證據：
- 其他說明：

## 填寫界線

這是人工觀察紀錄，不會自動把任何測試判定為通過。若前檢不符合、選錯檔案或無法確認操作結果，請停止並如實記錄；不得改用日常玩家存檔重試。
"""
    manual_record_path.write_text(manual_record, encoding="utf-8")

    url = f"http://127.0.0.1:{port}/"
    command = [
        str(browser_exe),
        f"--user-data-dir={profile}",
        "--no-first-run",
        "--no-default-browser-check",
        "--disable-sync",
        "--disable-extensions",
        "--disable-background-networking",
        "--disable-component-update",
        "--new-window",
        url,
    ]
    browser = launch_browser(command, root, server, browser_exe)

    print("隔離 Chromium 測試環境已建立。")
    print(f"瀏覽器：{browser_version or browser_exe.name}")
    print(f"產品 Git Blob SHA-1：{actual_blob}")
    print(f"產品複本 SHA-256：{product_sha256}")
    print(f"測試網址：{url}")
    print(f"合成 fixture：{FIXTURE_NAME}")
    print(f"人工觀察紀錄：{manual_record_path}")
    print(f"暫存工作目錄：{root}")
    print("")
    print("操作：先確認 preflight 的 Secure context=true、showSaveFilePicker=可用。")
    print("再開啟產品頁，點擊「綁定本機自動存檔」，只選取上述合成 fixture。")
    print("先可取消一次 picker（CR-02），再重新點擊並選取 fixture（CR-03/04）。")
    print("完成後關閉隔離瀏覽器，再回到此視窗按 Ctrl+C 產生 metadata-only 證據。")
    print("任何情況都不可選取日常玩家存檔。")
    print("")

    observations: list[dict[str, object]] = []
    last_sha = initial_sha
    stable_count = 0
    try:
        while True:
            time.sleep(1)
            try:
                current_sha = sha256_file(fixture_path)
                stat = fixture_path.stat()
                if current_sha != last_sha:
                    try:
                        parsed = json.loads(fixture_path.read_text(encoding="utf-8"))
                        valid_json = isinstance(parsed, dict)
                        has_box = isinstance(parsed.get("box"), dict) if valid_json else False
                        has_miyabi = bool(parsed.get("box", {}).get("miyabi")) if has_box else False
                        exact_synthetic_box = list(parsed.get("box", {}).keys()) == ["miyabi"] if has_box else False
                        notes_empty = parsed.get("notes") == {}
                        portraits_empty = parsed.get("portraits") == {}
                        top_level_keys_allowed = set(parsed).issubset({"version", "savedAt", "lang", "box", "notes", "portraits", "prefs"})
                    except Exception:
                        valid_json, has_box, has_miyabi = False, False, False
                        exact_synthetic_box, notes_empty, portraits_empty, top_level_keys_allowed = False, False, False, False
                    observations.append({
                        "observed_at_taipei": now_taipei(),
                        "sha256": current_sha,
                        "bytes": stat.st_size,
                        "mtime": stat.st_mtime,
                        "valid_json_object": valid_json,
                        "has_box_object": has_box,
                        "has_synthetic_miyabi_record": has_miyabi,
                        "box_keys_exactly_synthetic_miyabi": exact_synthetic_box,
                        "notes_empty": notes_empty,
                        "portraits_empty": portraits_empty,
                        "top_level_keys_allowed": top_level_keys_allowed,
                    })
                    print(f"觀測到 fixture SHA 變更：{current_sha}（{stat.st_size} bytes）")
                    last_sha = current_sha
                    stable_count = 0
                else:
                    stable_count += 1
            except (FileNotFoundError, PermissionError, OSError):
                continue
    except KeyboardInterrupt:
        pass
    finally:
        server.shutdown()
        server.server_close()
        try:
            if browser.poll() is None:
                browser.terminate()
                try:
                    browser.wait(timeout=8)
                except subprocess.TimeoutExpired:
                    browser.kill()
        except Exception:
            pass

    final_sha = sha256_file(fixture_path)
    try:
        final_obj = json.loads(fixture_path.read_text(encoding="utf-8"))
        final_valid = isinstance(final_obj, dict)
        final_has_box = isinstance(final_obj.get("box"), dict) if final_valid else False
        final_has_miyabi = bool(final_obj.get("box", {}).get("miyabi")) if final_has_box else False
        final_exact_synthetic_box = list(final_obj.get("box", {}).keys()) == ["miyabi"] if final_has_box else False
        final_notes_empty = final_obj.get("notes") == {}
        final_portraits_empty = final_obj.get("portraits") == {}
        final_top_level_keys_allowed = set(final_obj).issubset({"version", "savedAt", "lang", "box", "notes", "portraits", "prefs"})
    except Exception:
        final_valid, final_has_box, final_has_miyabi = False, False, False
        final_exact_synthetic_box, final_notes_empty, final_portraits_empty, final_top_level_keys_allowed = False, False, False, False

    report = {
        "recorded_at_taipei": now_taipei(),
        "platform": platform.platform(),
        "python": platform.python_version(),
        "browser_executable_name": browser_exe.name,
        "browser_version": browser_version,
        "product_git_blob_sha1": actual_blob,
        "product_copy_sha256": product_sha256,
        "fixture_name": FIXTURE_NAME,
        "manual_observation_file": manual_record_path.name,
        "fixture_initial_sha256": initial_sha,
        "fixture_final_sha256": final_sha,
        "fixture_final_bytes": fixture_path.stat().st_size,
        "fixture_changed": final_sha != initial_sha,
        "fixture_final_valid_json_object": final_valid,
        "fixture_final_has_box_object": final_has_box,
        "fixture_final_has_synthetic_miyabi_record": final_has_miyabi,
        "fixture_final_box_keys_exactly_synthetic_miyabi": final_exact_synthetic_box,
        "fixture_final_notes_empty": final_notes_empty,
        "fixture_final_portraits_empty": final_portraits_empty,
        "fixture_final_top_level_keys_allowed": final_top_level_keys_allowed,
        "observed_changes": observations,
        "interpretation": "Metadata only. A changed, parseable fixture is evidence of a browser write; it is not power-loss durability or full product acceptance.",
        "workspace_retained_for_manual_review": True,
    }
    report_path = root / "audit-observation.json"
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("")
    print(f"觀測報告：{report_path}")
    print(f"Fixture changed：{report['fixture_changed']}")
    print(f"Final JSON valid：{final_valid}")
    print("此報告不會自動標記測試 PASS；請依測試規格逐項人工核對。")
    print("隔離暫存目錄已保留；確認證據備份後再自行刪除。")
    return 0


if __name__ == "__main__":
    try:
        exit_code = main()
    except Exception as exc:
        import traceback
        print("")
        print("隔離 Chromium 測試工具發生未預期錯誤；本次測試未判定通過。")
        print(f"錯誤類型：{type(exc).__name__}")
        print(f"錯誤內容：{exc}")
        traceback.print_exc()
        pause_for_direct_python_failure(1)
        raise SystemExit(1)
    if exit_code != 0:
        pause_for_direct_python_failure(exit_code)
    raise SystemExit(exit_code)
