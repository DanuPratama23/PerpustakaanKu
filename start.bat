@echo off
title PerpustakaanKu - Launcher
color 0A

echo.
echo  ================================================
echo    PERPUSTAKAANKU - Sistem Informasi Perpustakaan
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

:: ── Cek folder server & client ─────────────────────
if not exist "server\index.js" (
    color 0C
    echo  [ERROR] Folder server tidak ditemukan!
    pause
    exit /b 1
)

if not exist "client\package.json" (
    color 0C
    echo  [ERROR] Folder client tidak ditemukan!
    pause
    exit /b 1
)

:: ── Install dependencies jika belum ada ───────────────
echo  [1/3] Mengecek dependensi server...
if not exist "server\node_modules" (
    echo        Menginstall server dependencies...
    cd server
    call npm install
    cd ..
    echo        Server dependencies selesai diinstall.
) else (
    echo        Server dependencies sudah ada. Lanjut...
)

echo.
echo  [2/3] Mengecek dependensi client...
if not exist "client\node_modules" (
    echo        Menginstall client dependencies...
    cd client
    call npm install
    cd ..
    echo        Client dependencies selesai diinstall.
) else (
    echo        Client dependencies sudah ada. Lanjut...
)

echo.
echo  [3/3] Menjalankan server...
echo.
echo  ------------------------------------------------
echo   Server  : http://localhost:5000
echo   Client  : http://localhost:5173
echo  ------------------------------------------------
echo.
echo  Tekan CTRL+C di masing-masing jendela untuk stop.
echo.

:: ── Jalankan server di jendela baru ──────────────────
start "PerpustakaanKu - Server (Port 5000)" cmd /k "color 0B && echo  [SERVER] API berjalan di http://localhost:5000 && echo. && cd server && npm run dev"

:: Tunggu 2 detik lalu jalankan client
timeout /t 2 /nobreak >nul

:: ── Jalankan client di jendela baru ─────────────────
start "PerpustakaanKu - Client (Port 5173)" cmd /k "color 0E && echo  [CLIENT] Dev server berjalan di http://localhost:5173 && echo. && cd client && npm run dev"

:: Tunggu 3 detik lalu buka browser
timeout /t 3 /nobreak >nul

:: ── Buka browser otomatis ─────────────────────────────
echo  Membuka browser...
start http://localhost:5173

echo.
echo  Semua layanan berhasil dijalankan!
echo  Jendela ini bisa ditutup.
echo.
pause
