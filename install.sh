#!/bin/bash
# Installation script for prompt-quiz-cmd CLI

echo "===================================="
echo "Prompt Quiz CLI - Installation"
echo "===================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "Node.js version:"
node --version
echo ""

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "ERROR: npm is not installed!"
    exit 1
fi

echo "npm version:"
npm --version
echo ""

echo "Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install dependencies"
    exit 1
fi

echo ""
echo "Building project..."
npm run build

if [ $? -ne 0 ]; then
    echo "ERROR: Failed to build project"
    exit 1
fi

echo ""
echo "===================================="
echo "Installation Complete!"
echo "===================================="
echo ""
echo "To use the CLI, run:"
echo "  node out/cli.js [command]"
echo ""
echo "Or link it globally:"
echo "  npm link"
echo ""
echo "Then you can use:"
echo "  prompt-quiz [command]"
echo ""
echo "Available commands:"
echo "  quiz      - Run the current quiz"
echo "  make      - Create a new quiz"
echo "  load      - Load a saved quiz"
echo "  list      - List available quizzes"
echo "  config    - View/update configuration"
echo ""
