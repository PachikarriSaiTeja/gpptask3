@echo off
echo ========================================
echo Multi-Tenant SaaS Platform - Docker Setup
echo ========================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo Error: Docker is not running. Please start Docker Desktop.
    pause
    exit /b 1
)

echo Docker is running
echo.

echo Cleaning up existing containers...
docker-compose down -v 2>nul

echo.
echo Building and starting services...
echo This may take a few minutes on first run...
echo.

docker-compose up -d --build

echo.
echo Waiting for services to start...
timeout /t 15 /nobreak >nul

echo.
echo Service Status:
docker-compose ps

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Access the application:
echo   Frontend: http://localhost:3000
echo   Backend API: http://localhost:5000
echo   Health Check: http://localhost:5000/api/health
echo.
echo Default Credentials:
echo   Super Admin:
echo     Email: superadmin@system.com
echo     Password: Admin@123
echo.
echo   Demo Tenant Admin:
echo     Email: admin@demo.com
echo     Password: Demo@123
echo     Subdomain: demo
echo.
echo   Demo Users:
echo     Email: user1@demo.com / Password: User@123
echo     Email: user2@demo.com / Password: User@123
echo.
echo Useful Commands:
echo   View logs: docker-compose logs -f
echo   Stop services: docker-compose down
echo   Restart services: docker-compose restart
echo.
pause
