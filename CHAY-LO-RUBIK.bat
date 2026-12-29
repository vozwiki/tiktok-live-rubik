@echo off
title Lo Xoay Rubik 3D - vozwiki.com
cd /d "%~dp0"

echo ============================================================
echo        LO XOAY RUBIK 3D - TIKTOK LIVE (VOZWIKI.COM)
echo ============================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo [LOI] May chua cai Node.js!
    echo Vui long tai va cai dat ban Node.js LTS tai: https://nodejs.org
    start https://nodejs.org
    pause
    exit /b 1
)

if not exist "node_modules\three\build\three.min.js" (
    echo [1/3] Dang cai dat thu vien lan dau ^(npm install^)...
    call npm install
    if errorlevel 1 (
        echo [LOI] Cai dat thu vien that bai. Vui long kiem tra mang Internet va thu lai.
        pause
        exit /b 1
    )
    echo.
)

if not exist "Lo-Xoay-Rubik-3D.exe" (
    if exist "%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe" (
        if exist "scripts\launcher.cs" (
            echo [2/3] Dang tao file khoi chay nhanh Lo-Xoay-Rubik-3D.exe...
            "%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /out:"Lo-Xoay-Rubik-3D.exe" "scripts\launcher.cs" >nul 2>nul
            if exist "Lo-Xoay-Rubik-3D.exe" (
                echo      -> Da tao xong Lo-Xoay-Rubik-3D.exe ^(lan sau chi can chay file .exe nay!^)
            )
        )
    )
)

echo [3/3] Dang khoi dong may chu Lo Xoay Rubik 3D...
echo.
echo   - Bang dieu khien + View : http://lvh.me:3000
echo   - Link OBS / Live Studio : http://lvh.me:3000/?mode=stage
echo   - Website                : https://www.vozwiki.com
echo   - Group Facebook         : https://www.facebook.com/groups/autolivetiktok
echo.
echo (Nhap username TikTok hoac bam nut test qua truc tiep tren Bang Dieu Khien)
echo.

start "" cmd /c "timeout /t 2 >nul & start http://lvh.me:3000"
node server.mjs
pause
