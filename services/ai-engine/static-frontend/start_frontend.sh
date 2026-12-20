#!/bin/bash
# SwasthCare AI Engine - Static Frontend Server (Linux/Mac)
# Serves the static frontend on http://localhost:8080

echo "Starting SwasthCare AI Static Frontend Server..."
echo ""
echo "The frontend will be available at: http://localhost:8080"
echo "Make sure the AI Engine Backend is running on http://localhost:8000"
echo ""

# Check if Python is available
if ! command -v python3 &> /dev/null; then
    if ! command -v python &> /dev/null; then
        echo "ERROR: Python not found"
        echo "Please install Python from https://python.org"
        exit 1
    fi
    PYTHON_CMD="python"
else
    PYTHON_CMD="python3"
fi

# Change to the static-frontend directory
cd "$(dirname "$0")"

echo "Starting HTTP server on port 8080..."
echo "Press Ctrl+C to stop the server"
echo ""

$PYTHON_CMD -m http.server 8080 --bind 0.0.0.0