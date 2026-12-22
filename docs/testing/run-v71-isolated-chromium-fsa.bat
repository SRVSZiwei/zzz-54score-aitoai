@echo off
setlocal
cd /d "%~dp0..\.."
where py >nul 2>nul
if %errorlevel%==0 (
  py -3 docs\testing\run-v71-isolated-chromium-fsa.py
) else (
  where python >nul 2>nul
  if %errorlevel%==0 (
    python docs\testing\run-v71-isolated-chromium-fsa.py
  ) else (
    echo 找不到 Python 3。請先安裝 Python 3，並勾選 Add Python to PATH。
    pause
    exit /b 2
  )
)
echo.
echo 測試準備器已結束。請保留畫面中的觀測報告路徑。
pause
