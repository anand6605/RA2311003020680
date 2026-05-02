#!/bin/bash

# Start the Campus Notifications Microservice
# This script starts both the backend and frontend servers

echo "========================================"
echo "Campus Notifications Microservice"
echo "========================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "Starting Backend Server (Port 8080)..."
echo ""

# Start backend in the background
cd notification_app_be
npm start &
BACKEND_PID=$!

sleep 3

echo "Starting Frontend Server (Port 3000)..."
echo ""

# Start frontend in the background
cd ../notification_app_fe
npm start &
FRONTEND_PID=$!

sleep 3

echo ""
echo "========================================"
echo "Services are starting..."
echo "========================================"
echo ""
echo "Backend:  http://localhost:8080"
echo "Frontend: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
