@echo off
echo Setting up Callixis MCP Server and Client...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Installing Node.js...
    winget install --id OpenJS.NodeJS.LTS -e --source winget --accept-package-agreements --accept-source-agreements
)

REM Check if Git is installed
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Installing Git...
    winget install --id Git.Git -e --source winget --accept-package-agreements --accept-source-agreements
)

REM Install dependencies
echo Installing dependencies...
npm install

REM Build the project
echo Building project...
npm run build

REM Run tests
echo Running tests...
npm test

REM Initialize Git if not already done
if not exist .git (
    echo Initializing Git repository...
    git init
    git add .
    git commit -m "Initial commit: Callixis MCP Server and Client"
    git branch -M main
    git remote add origin https://github.com/drpeppernut/Callixis-MCP.git
    git push -u origin main
)

echo Setup complete! You can now run:
echo - npm run dev (development server)
echo - npm run client (start client)
echo - npm test (run tests)