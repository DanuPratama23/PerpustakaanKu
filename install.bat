@echo off
title PerpustakaanKu - Instalasi Dependencies
color 0A

echo.
echo  ================================================
echo    PERPUSTAKAANKU - Instalasi Dependencies
echo  ================================================
echo.

:: ── Cek Node.js ───────────────────────────────────────
node -v >nul 2>&1
if %errorlevel% neq 0 (
    color 0C
    echo  [ERROR] Node.js tidak ditemukan!
    echo  Silakan install Node.js dari https://nodejs.org
    pause
    exit /b 1
)

echo  Node.js ditemukan:
node -v
echo.

:: ── Install server dependencies ───────────────────────
echo  [1/2] Menginstall dependencies server...
if not exist "server\package.json" (
    color 0C
    echo  [ERROR] Folder server tidak ditemukan!
    pause
    exit /b 1
)
cd server
call npm install
if %errorlevel% neq 0 (
    color 0C
    echo  [ERROR] Gagal menginstall server dependencies!
    pause
    exit /b 1
)
cd ..
echo  Server dependencies berhasil diinstall.
echo.

:: ── Install client dependencies ───────────────────────
echo  [2/2] Menginstall dependencies client...
if not exist "client\package.json" (
    color 0C
    echo  [ERROR] Folder client tidak ditemukan!
    pause
    exit /b 1
)
cd client
call npm install
if %errorlevel% neq 0 (
    color 0C
    echo  [ERROR] Gagal menginstall client dependencies!
    pause
    exit /b 1
)
cd ..
echo  Client dependencies berhasil diinstall.
echo.

:: ── Cek file .env ─────────────────────────────────────
echo  ------------------------------------------------
if not exist "server\.env" (
    color 0E
    echo  [PERINGATAN] File server\.env belum ada!
    echo  Buat file server\.env dengan isi berikut:
    echo.
    echo    DB_HOST=localhost
    echo    DB_USER=root
    echo    DB_PASSWORD=
    echo    DB_NAME=perpustakaanku
    echo    JWT_SECRET=perpustakaanku_secret_key
    echo    JWT_EXPIRES_IN=8h
    echo    PORT=5000
    echo.
    color 0A
) else (
    echo  File server\.env sudah ada.
)
echo  ------------------------------------------------
echo.
echo  Instalasi selesai! Jalankan start.bat untuk memulai aplikasi.
echo.
pause
