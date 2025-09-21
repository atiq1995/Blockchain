@echo off
echo ========================================
echo    Blockchain Docker Application
echo ========================================
echo.

echo Checking Docker installation...
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Docker is not installed or not running
    echo Please install Docker Desktop from https://www.docker.com/products/docker-desktop/
    pause
    exit /b 1
)
echo ✓ Docker is installed

echo.
echo Checking Docker Compose...
docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Docker Compose is not available
    echo Please ensure Docker Compose is installed
    pause
    exit /b 1
)
echo ✓ Docker Compose is available

echo.
echo Building and starting containers...
echo This may take a few minutes on first run...
echo.

docker-compose up --build

echo.
echo Application stopped.
pause
