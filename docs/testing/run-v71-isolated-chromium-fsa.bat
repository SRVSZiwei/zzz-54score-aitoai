@echo off
setlocal
cd /d "%~dp0..\\.."
where py >nul 2>nul
if %errorlevel%==0 (
  py -3 docs\\testing\\run-v71-isolated-chromium-fsa.py
) else (
  where python >nul 2>nul
  if %errorlevel%==0 (
    python docs\\testing\\run-v71-isolated-chromium-fsa.py
  ) else (
    echo 找不到 Python 3。請先安裝 Python 3，並勾選 Add Python to PATH。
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
echo 隔離 Chromium 測試準備器已成功結束。請保留畫面中的觀測報告路徑。
pause
exit /b 0
