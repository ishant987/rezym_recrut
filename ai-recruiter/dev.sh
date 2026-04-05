#!/bin/bash

# AI Recruiter Development Setup Script

echo "🚀 Starting AI Recruiter Development Environment"
echo "================================================="

# Check if we're in the right directory
if [ ! -d "ai-recruiter" ]; then
    echo "❌ Error: ai-recruiter directory not found. Please run this script from the parent directory."
    exit 1
fi

cd ai-recruiter

# Start backend in background
echo "📡 Starting backend server..."
cd backend
if [ ! -f ".env" ]; then
    echo "⚠️  Warning: .env file not found. Please copy .env.example to .env and configure your settings."
fi
npm run dev &
BACKEND_PID=$!
cd ..

# Wait a moment for backend to start
sleep 3

# Start frontend
echo "🌐 Starting frontend server..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ Development servers started!"
echo "📡 Backend: http://localhost:3001"
echo "🌐 Frontend: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop all servers"

# Wait for Ctrl+C
trap "echo '🛑 Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait