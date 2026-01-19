@echo off
REM CHARUSAT Attendance Tracker - Deployment Script (Windows)
REM This script deploys the application to production

echo ========================================
echo   CHARUSAT Attendance Tracker Deploy
echo ========================================
echo.

REM Step 1: Install dependencies
echo [1/6] Installing dependencies...
call npm ci --production
if errorlevel 1 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)
echo DONE
echo.

REM Step 2: Run database migrations
echo [2/6] Running database migrations...
node migrations/migrate.js
if errorlevel 1 (
    echo ERROR: Failed to run migrations
    pause
    exit /b 1
)
echo DONE
echo.

REM Step 3: Create logs directory
echo [3/6] Creating logs directory...
if not exist "logs" mkdir logs
echo DONE
echo.

REM Step 4: Install PM2 globally if not present
echo [4/6] Checking PM2 installation...
where pm2 >nul 2>nul
if errorlevel 1 (
    echo Installing PM2 globally...
    call npm install -g pm2
)
echo DONE
echo.

REM Step 5: Stop existing processes
echo [5/6] Stopping existing processes...
call pm2 stop attendance-tracker-api 2>nul
call pm2 delete attendance-tracker-api 2>nul
echo DONE
echo.

REM Step 6: Start application
echo [6/6] Starting application with PM2...
call pm2 start ecosystem.config.js --env production
if errorlevel 1 (
    echo ERROR: Failed to start application
    pause
    exit /b 1
)
echo DONE
echo.

REM Save PM2 configuration
call pm2 save

echo ========================================
echo   Deployment Completed Successfully!
echo ========================================
echo.
echo Application Status:
call pm2 status
echo.
echo Next Steps:
echo 1. Configure .env.production with production credentials
echo 2. Monitor logs: pm2 logs attendance-tracker-api
echo 3. Check status: pm2 status
echo 4. Restart: pm2 restart attendance-tracker-api
echo.
pause
