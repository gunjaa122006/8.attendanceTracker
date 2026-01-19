@echo off
REM ==================================================
REM   CHARUSAT Attendance Tracker
REM   Deployment Package Creator
REM ==================================================

setlocal enabledelayedexpansion

echo.
echo ========================================
echo   Creating Deployment Package
echo ========================================
echo.

REM Set variables
set PACKAGE_NAME=attendance-tracker-deployment
set TIMESTAMP=%date:~-4%%date:~4,2%%date:~7,2%_%time:~0,2%%time:~3,2%%time:~6,2%
set TIMESTAMP=%TIMESTAMP: =0%
set OUTPUT_DIR=.\deployment-packages
set OUTPUT_FILE=%OUTPUT_DIR%\%PACKAGE_NAME%_%TIMESTAMP%.zip

REM Create output directory
if not exist "%OUTPUT_DIR%" mkdir "%OUTPUT_DIR%"

echo [1/5] Preparing files...

REM Create temporary directory
set TEMP_DIR=%TEMP%\%PACKAGE_NAME%_temp
if exist "%TEMP_DIR%" rd /s /q "%TEMP_DIR%"
mkdir "%TEMP_DIR%"

REM Copy necessary files
echo Copying project files...
xcopy /E /I /Y /EXCLUDE:package-exclude.txt . "%TEMP_DIR%" >nul 2>&1

REM Create exclusion patterns if not exists
if not exist package-exclude.txt (
    echo node_modules\> package-exclude.txt
    echo .git\>> package-exclude.txt
    echo logs\>> package-exclude.txt
    echo *.log>> package-exclude.txt
    echo .env>> package-exclude.txt
    echo deployment-packages\>> package-exclude.txt
)

echo DONE
echo.

echo [2/5] Creating deployment checklist...
(
echo # DEPLOYMENT CHECKLIST
echo.
echo Before deploying, ensure you have completed:
echo.
echo [ ] 1. Server Requirements
echo    - Node.js 18+ installed
echo    - PostgreSQL 12+ installed
echo    - PM2 installed globally: npm install -g pm2
echo.
echo [ ] 2. Database Setup
echo    - PostgreSQL service running
echo    - Database 'attendance_tracker' created
echo    - Database user configured
echo.
echo [ ] 3. Configuration
echo    - Copy .env.production to .env
echo    - Update database credentials
echo    - Update security secrets
echo    - Configure ALLOWED_ORIGINS
echo.
echo [ ] 4. Network
echo    - Firewall configured for port 4000
echo    - Domain DNS configured ^(if applicable^)
echo    - SSL certificate ready ^(if using HTTPS^)
echo.
echo [ ] 5. Deployment Steps
echo    1. Extract this package to server
echo    2. cd attendance-tracker
echo    3. npm install --production
echo    4. node migrations/migrate.js
echo    5. Run deploy.bat ^(Windows^) or ./deploy.sh ^(Linux/Mac^)
echo.
echo [ ] 6. Post-Deployment
echo    - Test health endpoint: http://localhost:4000/health
echo    - Check PM2 status: pm2 status
echo    - Monitor logs: pm2 logs attendance-tracker-api
echo    - Setup backup cron job
echo.
echo For detailed instructions, see DEPLOYMENT.md
) > "%TEMP_DIR%\DEPLOYMENT-CHECKLIST.txt"

echo DONE
echo.

echo [3/5] Creating quick start guide...
(
echo # QUICK START GUIDE
echo.
echo ## Windows Deployment
echo.
echo 1. Install Prerequisites:
echo    - Node.js: https://nodejs.org/
echo    - PostgreSQL: https://www.postgresql.org/download/windows/
echo    - PM2: npm install -g pm2
echo.
echo 2. Setup Database:
echo    psql -U postgres
echo    CREATE DATABASE attendance_tracker;
echo    \q
echo.
echo 3. Configure Environment:
echo    copy .env.production .env
echo    notepad .env  ^(Update credentials^)
echo.
echo 4. Deploy:
echo    npm install --production
echo    node migrations/migrate.js
echo    deploy.bat
echo.
echo 5. Verify:
echo    curl http://localhost:4000/health
echo    pm2 status
echo.
echo ## Linux/Mac Deployment
echo.
echo 1. Install Prerequisites:
echo    sudo apt update
echo    sudo apt install nodejs npm postgresql
echo    sudo npm install -g pm2
echo.
echo 2. Setup Database:
echo    sudo -u postgres psql
echo    CREATE DATABASE attendance_tracker;
echo    \q
echo.
echo 3. Configure Environment:
echo    cp .env.production .env
echo    nano .env  ^(Update credentials^)
echo.
echo 4. Deploy:
echo    npm install --production
echo    node migrations/migrate.js
echo    chmod +x deploy.sh
echo    ./deploy.sh
echo.
echo 5. Verify:
echo    curl http://localhost:4000/health
echo    pm2 status
echo.
echo ## Troubleshooting
echo.
echo - Port already in use: Change PORT in .env
echo - Database connection failed: Check credentials in .env
echo - PM2 not found: npm install -g pm2
echo - Permission denied: Run as administrator/sudo
echo.
echo For complete guide, see DEPLOYMENT.md
) > "%TEMP_DIR%\QUICKSTART.txt"

echo DONE
echo.

echo [4/5] Compressing package...

REM Check if PowerShell is available for compression
where powershell >nul 2>&1
if %errorlevel% equ 0 (
    powershell -Command "Compress-Archive -Path '%TEMP_DIR%\*' -DestinationPath '%OUTPUT_FILE%' -Force"
    if %errorlevel% equ 0 (
        echo DONE
    ) else (
        echo WARNING: PowerShell compression failed
        echo Please manually zip the contents of: %TEMP_DIR%
    )
) else (
    echo WARNING: PowerShell not available for compression
    echo Please manually zip the contents of: %TEMP_DIR%
    pause
)

echo.

echo [5/5] Cleaning up...
rd /s /q "%TEMP_DIR%"
echo DONE
echo.

echo ========================================
echo   Package Created Successfully!
echo ========================================
echo.
echo Package Location: %OUTPUT_FILE%
echo Package Size: 
for %%A in ("%OUTPUT_FILE%") do echo %%~zA bytes
echo.
echo Next Steps:
echo 1. Copy the package to your production server
echo 2. Extract the package
echo 3. Follow instructions in QUICKSTART.txt
echo 4. See DEPLOYMENT.md for detailed guide
echo.
echo ========================================

pause
