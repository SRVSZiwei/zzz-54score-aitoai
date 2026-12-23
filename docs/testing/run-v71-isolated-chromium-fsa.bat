@echo off
setlocal
cd /d "%~dp0..\.."
set "ZZZ54SCORE_LAUNCHED_BY_BAT=1"
where py >nul 2>nul
if %errorlevel%==0 (
  py -3 -c "import sys; raise SystemExit(sys.version_info < (3, 10))"
  if errorlevel 1 goto python_version_error
  py -3 docs\testing\run-v71-isolated-chromium-fsa.py
) else (
  where python >nul 2>nul
  if %errorlevel%==0 (
    python -c "import sys; raise SystemExit(sys.version_info < (3, 10))"
    if errorlevel 1 goto python_version_error
    python docs\testing\run-v71-isolated-chromium-fsa.py
  ) else (
    echo 找不到 Python 3.10 或更新版本。請先安裝 Python 3.10+，並勾選 Add Python to PATH。
    pause
    exit /b 2
  )
)
set "RUN_RESULT=%ERRORLEVEL%"
if not "%RUN_RESULT%"=="0" (
  echo.
  echo 隔離 Chromium 測試準備器失敗，結束代碼：%RUN_RESULT%
  pause
  exit /b %RUN_RESULT%
)
echo.
echo 測試工具已結束。請核對觀測報告與人工紀錄；這不代表 CR-01～CR-05 通過。
pause
exit /b 0

:python_version_error
echo.
echo Python 版本太舊。此測試工具需要 Python 3.10 或更新版本。
pause
exit /b 2
