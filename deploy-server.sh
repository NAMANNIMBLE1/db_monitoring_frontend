#!/bin/bash

# Server Deployment Script for InfraDB Monitoring Frontend

echo "🚀 Starting Frontend Server Deployment..."

# Check if we're on the correct machine
if [ "$(hostname)" != "nex-latitude5420" ]; then
    echo "⚠️  Warning: This script is designed for local development on 10.10.8.22"
    echo "   If deploying to actual server, adjust the IP addresses accordingly"
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Start the frontend server on server IP
echo "🌐 Starting frontend on http://10.10.8.22:3001"
echo "📝 Make sure backend is running on http://10.10.8.22:9000"
echo "🔗 Access the monitoring dashboard at: http://10.10.8.22:3001"
echo ""
echo "⚠️  Note: This will bind to 10.10.8.22 - make sure this IP is accessible!"
echo ""

# Start the development server
npm run dev
