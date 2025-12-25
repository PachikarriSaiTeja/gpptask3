#!/bin/bash

# Multi-Tenant SaaS Platform - Initialization Script

echo "🚀 Multi-Tenant SaaS Platform - Docker Setup"
echo "=============================================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

echo "✅ Docker and Docker Compose are installed"
echo ""

# Stop and remove existing containers
echo "🧹 Cleaning up existing containers..."
docker-compose down -v 2>/dev/null

echo ""
echo "🏗️  Building and starting services..."
echo "This may take a few minutes on first run..."
echo ""

# Build and start services
docker-compose up -d --build

echo ""
echo "⏳ Waiting for services to be healthy..."
sleep 10

# Check service status
echo ""
echo "📊 Service Status:"
docker-compose ps

echo ""
echo "🔍 Checking backend health..."
sleep 5

# Try to access health endpoint
if curl -f http://localhost:5000/api/health > /dev/null 2>&1; then
    echo "✅ Backend is healthy!"
else
    echo "⚠️  Backend health check failed. Checking logs..."
    docker-compose logs backend | tail -20
fi

echo ""
echo "=============================================="
echo "🎉 Setup Complete!"
echo "=============================================="
echo ""
echo "📝 Access the application:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:5000"
echo "   Health Check: http://localhost:5000/api/health"
echo ""
echo "🔑 Default Credentials:"
echo "   Super Admin:"
echo "     Email: superadmin@system.com"
echo "     Password: Admin@123"
echo ""
echo "   Demo Tenant Admin:"
echo "     Email: admin@demo.com"
echo "     Password: Demo@123"
echo "     Subdomain: demo"
echo ""
echo "   Demo Users:"
echo "     Email: user1@demo.com / Password: User@123"
echo "     Email: user2@demo.com / Password: User@123"
echo ""
echo "📚 Useful Commands:"
echo "   View logs: docker-compose logs -f"
echo "   Stop services: docker-compose down"
echo "   Restart services: docker-compose restart"
echo "   Remove all data: docker-compose down -v"
echo ""
