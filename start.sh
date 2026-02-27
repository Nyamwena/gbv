#!/bin/bash

# GBV Hotline System - Startup Script
# This script starts both backend and frontend servers

echo "🚀 Starting GBV Hotline System..."
echo "=================================="

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}❌ Python 3 is not installed. Please install Python 3.8 or higher.${NC}"
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js 14 or higher.${NC}"
    exit 1
fi

echo -e "${BLUE}📦 Installing dependencies...${NC}"

# Install backend dependencies
echo "Installing Python dependencies..."
cd backend
pip install -r requirements.txt > /dev/null 2>&1
cd ..

# Install frontend dependencies
echo "Installing Node dependencies..."
cd frontend
npm install > /dev/null 2>&1
cd ..

echo -e "${GREEN}✅ Dependencies installed${NC}"
echo ""

# Start backend server in background
echo -e "${BLUE}🔧 Starting Backend API Server...${NC}"
cd backend
python3 app.py &
BACKEND_PID=$!
cd ..
echo -e "${GREEN}✅ Backend running on http://localhost:5000 (PID: $BACKEND_PID)${NC}"

# Wait for backend to start
sleep 3

# Start frontend server
echo -e "${BLUE}🎨 Starting Frontend React Server...${NC}"
cd frontend
echo -e "${GREEN}✅ Frontend will open at http://localhost:3000${NC}"
echo ""
echo "=================================="
echo "🎉 GBV Hotline System is running!"
echo "=================================="
echo ""
echo "📍 User Interface: http://localhost:3000"
echo "📍 API Backend: http://localhost:5000"
echo ""
echo "🔐 Admin Login Credentials:"
echo "   Username: admin"
echo "   Password: admin123"
echo ""
echo "Press Ctrl+C to stop all servers"
echo ""

npm start

# Cleanup: Kill backend when frontend is stopped
kill $BACKEND_PID
