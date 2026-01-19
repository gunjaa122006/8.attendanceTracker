# 🌐 Deploy to Public Domain - Complete Guide

## 🎯 Best Options for Public Deployment

Choose based on your needs:

| Platform | Difficulty | Cost | Best For |
|----------|-----------|------|----------|
| **Railway** | ⭐ Easy | $5/month | Quick deployment, students |
| **Render** | ⭐ Easy | Free tier | Testing, small projects |
| **DigitalOcean** | ⭐⭐ Medium | $6/month | Full control, production |
| **AWS** | ⭐⭐⭐ Hard | $10+/month | Enterprise, scalability |
| **Heroku** | ⭐ Easy | $7/month | Traditional, reliable |

---

## 🚀 OPTION 1: Railway (RECOMMENDED - Easiest)

**Why Railway?**
- ✅ Deploy in 5 minutes
- ✅ Free $5 credit to start
- ✅ Auto SSL certificate
- ✅ PostgreSQL included
- ✅ Custom domain support
- ✅ Auto-deploy from Git

### Step-by-Step Deployment

**1. Create Account**
- Go to https://railway.app/
- Sign up with GitHub

**2. Prepare Your Code**

Create `railway.json`:
```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "numReplicas": 1,
    "startCommand": "node server.js",
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
```

Create `Procfile`:
```
web: node server.js
```

**3. Deploy via Railway CLI**

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Add PostgreSQL
railway add

# Select: PostgreSQL

# Deploy
railway up
```

**4. Configure Environment Variables**

Go to Railway Dashboard → Your Project → Variables

Add these variables:
```env
NODE_ENV=production
PORT=${{RAILWAY_PORT}}
DB_HOST=${{PGHOST}}
DB_PORT=${{PGPORT}}
DB_NAME=${{PGDATABASE}}
DB_USER=${{PGUSER}}
DB_PASSWORD=${{PGPASSWORD}}
SESSION_SECRET=your_generated_secret_here
JWT_SECRET=your_generated_secret_here
ALLOWED_ORIGINS=https://your-app.up.railway.app
```

**5. Run Migrations**

```bash
# Connect to Railway
railway shell

# Run migrations
node migrations/migrate.js

# Seed data (optional)
node migrations/seed.js

# Exit
exit
```

**6. Add Custom Domain**

In Railway Dashboard:
1. Go to Settings → Domains
2. Click "Add Domain"
3. Enter your domain: `attendance.charusat.ac.in`
4. Add DNS records shown (CNAME or A record)
5. Wait for SSL certificate (automatic)

**Your app is live!** 🎉

---

## 🚀 OPTION 2: Render (Easiest - Free Tier Available)

**Why Render?**
- ✅ Free tier available
- ✅ Auto SSL
- ✅ PostgreSQL included (free)
- ✅ Deploy from GitHub
- ✅ No credit card needed

### Step-by-Step Deployment

**1. Create Account**
- Go to https://render.com/
- Sign up with GitHub

**2. Create PostgreSQL Database**

1. Click "New +" → "PostgreSQL"
2. Name: `attendance-tracker-db`
3. Select Free plan
4. Click "Create Database"
5. Copy connection details

**3. Create Web Service**

1. Click "New +" → "Web Service"
2. Connect your GitHub repository
3. Configure:
   - **Name**: `attendance-tracker`
   - **Environment**: `Node`
   - **Build Command**: `npm install && node migrations/migrate.js`
   - **Start Command**: `node server.js`
   - **Plan**: Free

**4. Add Environment Variables**

Click "Environment" tab, add:
```env
NODE_ENV=production
DB_HOST=<from database internal URL>
DB_PORT=5432
DB_NAME=<from database>
DB_USER=<from database>
DB_PASSWORD=<from database>
SESSION_SECRET=generate_random_32_char_here
JWT_SECRET=generate_random_32_char_here
ALLOWED_ORIGINS=https://attendance-tracker.onrender.com
```

**5. Add Custom Domain**

1. Go to Settings → Custom Domain
2. Add domain: `attendance.charusat.ac.in`
3. Add CNAME record to your DNS:
   ```
   CNAME attendance attendance-tracker.onrender.com
   ```
4. SSL auto-configured ✅

**Your app is live!** 🎉

---

## 🚀 OPTION 3: DigitalOcean (Full Control)

**Why DigitalOcean?**
- ✅ Full server control
- ✅ Production-grade
- ✅ Scalable
- ✅ $200 free credit for students

### Step-by-Step Deployment

**1. Create Droplet**

1. Go to https://www.digitalocean.com/
2. Create → Droplets
3. Select:
   - **Image**: Ubuntu 22.04 LTS
   - **Plan**: Basic $6/month (1GB RAM)
   - **Region**: Choose closest to users
   - **Authentication**: SSH Key (recommended)

**2. Connect to Server**

```bash
ssh root@your_droplet_ip
```

**3. Install Dependencies**

```bash
# Update system
apt update && apt upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Install PostgreSQL
apt install -y postgresql postgresql-contrib

# Install PM2
npm install -g pm2

# Install Nginx
apt install -y nginx

# Install Certbot (for SSL)
apt install -y certbot python3-certbot-nginx
```

**4. Setup Database**

```bash
# Switch to postgres user
sudo -u postgres psql

# Create database and user
CREATE DATABASE attendance_tracker;
CREATE USER attendance_app WITH PASSWORD 'your_strong_password';
GRANT ALL PRIVILEGES ON DATABASE attendance_tracker TO attendance_app;
\q
```

**5. Deploy Application**

```bash
# Create directory
mkdir -p /var/www/attendance-tracker
cd /var/www/attendance-tracker

# Upload your code (use Git)
git clone https://your-repo-url.git .

# Or use SCP from local machine:
# scp -r d:\8.Attendtrack\attendance-tracker/* root@your_ip:/var/www/attendance-tracker/

# Install dependencies
npm install --production

# Create .env file
nano .env
```

Add to .env:
```env
NODE_ENV=production
PORT=4000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=attendance_tracker
DB_USER=attendance_app
DB_PASSWORD=your_strong_password
SESSION_SECRET=generate_random_32_char
JWT_SECRET=generate_random_32_char
ALLOWED_ORIGINS=https://attendance.charusat.ac.in
```

**6. Run Migrations**

```bash
node migrations/migrate.js
node migrations/seed.js  # Optional
```

**7. Start with PM2**

```bash
pm2 start server.js --name attendance-tracker
pm2 save
pm2 startup
```

**8. Configure Nginx**

```bash
nano /etc/nginx/sites-available/attendance-tracker
```

Add:
```nginx
server {
    listen 80;
    server_name attendance.charusat.ac.in;

    location / {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site:
```bash
ln -s /etc/nginx/sites-available/attendance-tracker /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

**9. Setup SSL Certificate**

```bash
# Install SSL
certbot --nginx -d attendance.charusat.ac.in

# Test auto-renewal
certbot renew --dry-run
```

**10. Configure Firewall**

```bash
ufw allow 22      # SSH
ufw allow 80      # HTTP
ufw allow 443     # HTTPS
ufw enable
```

**11. Point Domain to Server**

In your domain registrar (GoDaddy, Namecheap, etc.):

Add A Record:
```
Type: A
Name: attendance
Value: your_droplet_ip
TTL: 3600
```

**Your app is live!** 🎉

---

## 🌐 Domain Configuration

### If You Don't Have a Domain Yet

**Purchase domain from:**
- **Namecheap**: https://www.namecheap.com/ (~$10/year)
- **GoDaddy**: https://www.godaddy.com/
- **Google Domains**: https://domains.google/
- **Hostinger**: https://www.hostinger.com/

**Or Get Free Subdomain:**
- **FreeDNS**: https://freedns.afraid.org/
- **No-IP**: https://www.noip.com/
- **DuckDNS**: https://www.duckdns.org/

### DNS Configuration Examples

**For Railway/Render (CNAME):**
```
Type: CNAME
Name: attendance
Value: your-app.up.railway.app (or onrender.com)
TTL: 3600
```

**For DigitalOcean/VPS (A Record):**
```
Type: A
Name: attendance
Value: 165.232.XXX.XXX (your server IP)
TTL: 3600
```

**For Root Domain:**
```
Type: A
Name: @
Value: your_server_ip
TTL: 3600
```

---

## 📊 Quick Comparison

### Railway vs Render vs DigitalOcean

**Railway:**
```
✅ Fastest deployment (5 minutes)
✅ Best for beginners
✅ Auto PostgreSQL included
❌ No free tier (after $5 credit)
💰 ~$5/month
```

**Render:**
```
✅ Free tier available
✅ Easy deployment
✅ Auto SSL
⚠️ Free tier has limitations (spins down after inactivity)
💰 Free or $7/month
```

**DigitalOcean:**
```
✅ Full control
✅ Production-grade
✅ No vendor lock-in
✅ Student credit available
❌ More setup required
💰 $6/month + domain
```

---

## 🎓 CHARUSAT University Recommended Setup

For **CHARUSAT University** deployment, I recommend:

### Phase 1: Testing (Free)
**Use: Render Free Tier**
- URL: `https://attendance-tracker.onrender.com`
- Cost: Free
- Purpose: Testing and demonstration

### Phase 2: Production (Paid)
**Use: DigitalOcean Droplet + Custom Domain**
- URL: `https://attendance.charusat.ac.in`
- Cost: $6/month + $10/year domain
- Purpose: Production use for university

### Setup for CHARUSAT:

1. **Register domain** (if not already):
   - `charusat.ac.in` (if you own this)
   - Or `attendance-charusat.com`

2. **Deploy to DigitalOcean** (most professional):
   - Follow Option 3 above
   - Use subdomain: `attendance.charusat.ac.in`

3. **Configure SSL** with Let's Encrypt (free)

4. **Setup monitoring** with UptimeRobot (free)

---

## 🔧 Post-Deployment Configuration

### Update CORS Origins

In your `.env` on server:
```env
ALLOWED_ORIGINS=https://attendance.charusat.ac.in,https://www.charusat.ac.in
```

### Update Frontend URLs

If you have a frontend app, update API URL:
```javascript
const API_URL = 'https://attendance.charusat.ac.in/api';
```

### Test Deployment

```bash
# Health check
curl https://attendance.charusat.ac.in/health

# API test
curl https://attendance.charusat.ac.in/api/students

# SSL test
curl https://www.ssllabs.com/ssltest/analyze.html?d=attendance.charusat.ac.in
```

---

## 🆘 Common Issues

### Issue: Domain not resolving
**Solution:** DNS propagation takes 24-48 hours. Check with:
```bash
nslookup attendance.charusat.ac.in
```

### Issue: SSL certificate error
**Solution:** Wait for certificate provisioning (5-10 minutes) or run:
```bash
certbot --nginx -d attendance.charusat.ac.in
```

### Issue: 502 Bad Gateway
**Solution:** Check if app is running:
```bash
pm2 status
pm2 logs
```

### Issue: Database connection error
**Solution:** Check .env credentials and PostgreSQL is running:
```bash
systemctl status postgresql
```

---

## 📞 Next Steps

**Choose your deployment method:**

1. **🟢 Easiest**: Railway (5 minutes, $5/month)
   - Best for: Quick deployment, beginners
   - Start: https://railway.app/

2. **🟡 Easy**: Render (10 minutes, Free/Paid)
   - Best for: Testing, small projects
   - Start: https://render.com/

3. **🔵 Professional**: DigitalOcean (30 minutes, $6/month)
   - Best for: Production, full control
   - Start: https://www.digitalocean.com/

**Need help?** Let me know which option you want to use and I'll guide you through the specific steps!

---

## 🎉 After Deployment

Once deployed, your API will be accessible at:
```
https://attendance.charusat.ac.in/api/students
https://attendance.charusat.ac.in/api/attendance/student/1
https://attendance.charusat.ac.in/health
```

Share this URL with your frontend developers! 🚀
