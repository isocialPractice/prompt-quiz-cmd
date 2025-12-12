@echo off
REM Installation script for prompt-quiz-cmd CLI

echo ====================================
echo Prompt Quiz CLI - Installation
echo ====================================
echo.

REM Check if Node.js is installed
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js version:
node --version
echo.

REM Check if npm is installed
where npm >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: npm is not installed!
    pause
    exit /b 1
)

echo npm version:
npm --version
echo.

echo Installing dependencies...
call npm install

if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo Building project...
call npm run build

if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to build project
    pause
    exit /b 1
)

echo.
echo ====================================
echo Installation Complete!
echo ====================================
echo.
echo To use the CLI, run:
echo   node out\cli.js [command]
echo.
echo Or link it globally:
echo   npm link
echo.
echo Then you can use:
echo   prompt-quiz [command]
echo.
echo Available commands:
echo   quiz      - Run the current quiz
echo   make      - Create a new quiz
echo   load      - Load a saved quiz
echo   list      - List available quizzes
echo   config    - View/update configuration
echo.
pause
