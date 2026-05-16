@echo off
REM Adda - Bengali Chat Application
REM Quick Start Script for Windows

echo.
echo 🧡 Welcome to Adda - Bengali Chat Application!
echo ================================================
echo.

REM Check Java
java -version >nul 2>&1
if errorlevel 1 (
    echo ❌ Java not found. Please install Java 17 or higher.
    pause
    exit /b 1
)
for /f "tokens=3" %%i in ('java -version 2^>^&1 ^| findstr "version"') do (
    echo ✅ Java found: %%i
)

REM Check Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js not found. Please install Node.js 16 or higher.
    pause
    exit /b 1
)
for /f %%i in ('node --version') do (
    echo ✅ Node.js found: %%i
)

REM Check MySQL
mysql --version >nul 2>&1
if errorlevel 1 (
    echo ❌ MySQL not found. Please install MySQL 8.
    pause
    exit /b 1
)
echo ✅ MySQL found

REM Check Maven
mvn --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Maven not found. Please install Maven 3.6+.
    pause
    exit /b 1
)
echo ✅ Maven found

echo.
echo Setting up Adda...
echo.

REM Create database
echo Creating database...
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS adda_db;"
mysql -u root -p adda_db < database-schema.sql
echo ✅ Database created

echo.
echo ================================================
echo 🎉 Setup complete!
echo ================================================
echo.
echo To start the application:
echo.
echo 1. Terminal 1 - Start Backend:
echo    cd backend
echo    mvn spring-boot:run
echo.
echo 2. Terminal 2 - Start Frontend:
echo    cd frontend
echo    npm install
echo    npm run dev
echo.
echo Backend: http://localhost:8080
echo Frontend: http://localhost:3000
echo.
pause
