#!/bin/bash

echo "==============================================="
echo "Nabha Digital Learning Platform"
echo "Rural Education Innovation"
echo "==============================================="
echo

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "Node.js detected: $(node --version)"
echo

echo "Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install dependencies"
    exit 1
fi

echo
echo "Starting the server..."
echo
echo "Platform will be available at: http://localhost:5000"
echo
echo "Demo Credentials:"
echo "================"
echo "Admin:   admin@nabha.edu / admin123"
echo "Teacher: teacher@nabha.edu / teacher123"
echo "Student: student@nabha.edu / student123"
echo
echo "Press Ctrl+C to stop the server"
echo

npm start
