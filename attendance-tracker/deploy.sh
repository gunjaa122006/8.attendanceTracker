#!/bin/bash

# CHARUSAT Attendance Tracker - Deployment Script (Linux/Mac)
# This script deploys the application to production

echo "🚀 Starting Deployment Process..."

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Step 1: Install dependencies
echo -e "${YELLOW}📦 Installing dependencies...${NC}"
npm ci --production

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to install dependencies${NC}"
    exit 1
fi

# Step 2: Run database migrations
echo -e "${YELLOW}🗄️  Running database migrations...${NC}"
node migrations/migrate.js

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to run migrations${NC}"
    exit 1
fi

# Step 3: Create logs directory
echo -e "${YELLOW}📁 Creating logs directory...${NC}"
mkdir -p logs

# Step 4: Stop existing PM2 process
echo -e "${YELLOW}🛑 Stopping existing processes...${NC}"
pm2 stop attendance-tracker-api 2>/dev/null || true
pm2 delete attendance-tracker-api 2>/dev/null || true

# Step 5: Start application with PM2
echo -e "${YELLOW}▶️  Starting application with PM2...${NC}"
pm2 start ecosystem.config.js --env production

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to start application${NC}"
    exit 1
fi

# Step 6: Save PM2 configuration
echo -e "${YELLOW}💾 Saving PM2 configuration...${NC}"
pm2 save

# Step 7: Setup PM2 startup script
echo -e "${YELLOW}🔧 Setting up PM2 startup script...${NC}"
pm2 startup

echo -e "${GREEN}✅ Deployment completed successfully!${NC}"
echo -e "${GREEN}📊 Application Status:${NC}"
pm2 status

echo -e "\n${GREEN}🎯 Next Steps:${NC}"
echo "1. Configure your .env.production file with production credentials"
echo "2. Set up reverse proxy (nginx) if needed"
echo "3. Configure SSL certificate"
echo "4. Monitor logs: pm2 logs attendance-tracker-api"
echo "5. Check status: pm2 status"
