#!/bin/bash

# Adda - Bengali Chat Application
# Quick Start Script

echo "🧡 Welcome to Adda - Bengali Chat Application!"
echo "================================================"
echo ""

# Check prerequisites
echo "Checking prerequisites..."

# Check Java
if ! command -v java &> /dev/null; then
    echo "❌ Java not found. Please install Java 17 or higher."
    exit 1
fi
echo "✅ Java found: $(java -version 2>&1 | head -1)"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 16 or higher."
    exit 1
fi
echo "✅ Node.js found: $(node --version)"

# Check MySQL
if ! command -v mysql &> /dev/null; then
    echo "❌ MySQL not found. Please install MySQL 8."
    exit 1
fi
echo "✅ MySQL found"

# Check Maven
if ! command -v mvn &> /dev/null; then
    echo "❌ Maven not found. Please install Maven 3.6+."
    exit 1
fi
echo "✅ Maven found: $(mvn --version | head -1)"

echo ""
echo "Setting up Adda..."
echo ""

# Create database
echo "Creating database..."
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS adda_db;"
mysql -u root -p adda_db < database-schema.sql
echo "✅ Database created"

echo ""
echo "Starting backend..."
cd backend
mvn clean install -DskipTests
mvn spring-boot:run &
BACKEND_PID=$!
cd ..

sleep 3

echo ""
echo "Starting frontend..."
cd frontend
npm install
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "================================================"
echo "🎉 Adda is starting!"
echo "================================================"
echo ""
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:8080"
echo ""
echo "Press Ctrl+C to stop both services"
echo ""

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
