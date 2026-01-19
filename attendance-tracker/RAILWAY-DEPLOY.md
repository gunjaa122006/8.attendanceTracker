# 🚀 Quick Deploy to Railway (5 Minutes)

## Step-by-Step Guide

### Prerequisites
- GitHub account
- Your code pushed to GitHub repository

---

## 📋 Step 1: Push Code to GitHub

```powershell
cd d:\8.Attendtrack\attendance-tracker

# Initialize git (if not already)
git init

# Add all files
git add .

# Commit
git commit -m "Ready for deployment"

# Create repository on GitHub, then:
git remote add origin https://github.com/your-username/attendance-tracker.git

# Push
git push -u origin main
```

---

## 🚂 Step 2: Deploy to Railway

### A. Create Account
1. Go to https://railway.app/
2. Click "Start a New Project"
3. Sign in with GitHub

### B. Create New Project
1. Click "New Project"
2. Select "Deploy from GitHub repo"
3. Choose your `attendance-tracker` repository
4. Click "Deploy Now"

### C. Add PostgreSQL Database
1. In your project, click "New"
2. Select "Database"
3. Choose "PostgreSQL"
4. Wait for database to provision

### D. Configure Environment Variables

Click on your web service → Variables → Add variables:

```env
NODE_ENV=production
PORT=${{RAILWAY_PUBLIC_PORT}}
DB_HOST=${{POSTGRES_HOST}}
DB_PORT=${{POSTGRES_PORT}}
DB_NAME=${{POSTGRES_DATABASE}}
DB_USER=${{POSTGRES_USER}}
DB_PASSWORD=${{POSTGRES_PASSWORD}}
SESSION_SECRET=your_random_32_character_secret_here
JWT_SECRET=your_another_random_32_character_secret
ALLOWED_ORIGINS=https://${{RAILWAY_PUBLIC_DOMAIN}}
```

**Generate secrets on your computer:**
```powershell
# Run this in PowerShell to generate secrets
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | % {[char]$_})
```

### E. Run Migrations

1. Click on your service → "Settings"
2. Scroll to "Deploy" section
3. Add to "Custom Build Command":
   ```
   npm install && node migrations/migrate.js
   ```

### F. Deploy!

Railway will automatically:
- ✅ Install dependencies
- ✅ Run migrations
- ✅ Start your application
- ✅ Generate SSL certificate
- ✅ Give you a public URL

**Your app is live!** Format: `https://attendance-tracker-production-xxxx.up.railway.app`

---

## 🌐 Step 3: Add Custom Domain (Optional)

### A. In Railway:
1. Click your service → "Settings"
2. Scroll to "Domains"
3. Click "Generate Domain" (gets free railway domain)
4. Or click "Custom Domain"
5. Enter: `attendance.charusat.ac.in`
6. Railway will show DNS records to add

### B. In Your Domain Provider:

**If using subdomain** (recommended):
```
Type: CNAME
Name: attendance
Value: attendance-tracker-production-xxxx.up.railway.app
TTL: 3600
```

**If using root domain**:
```
Type: A
Name: @
Value: [IP shown in Railway]
TTL: 3600
```

### C. Wait for SSL
- Railway automatically provisions SSL certificate
- Takes 5-10 minutes
- You'll see ✅ when ready

---

## ✅ Step 4: Verify Deployment

Test your API:

```powershell
# Health check
Invoke-RestMethod https://your-app.up.railway.app/health

# Get students
Invoke-RestMethod https://your-app.up.railway.app/api/students

# API documentation
Start-Process https://your-app.up.railway.app
```

---

## 📊 Monitoring Your App

### View Logs
1. Railway Dashboard → Your Service
2. Click "View Logs"
3. See real-time application logs

### View Metrics
- CPU usage
- Memory usage
- Network traffic
- Request count

### Check Database
1. Click on PostgreSQL service
2. View "Metrics" tab
3. Check connection count, queries

---

## 💰 Pricing

**Railway Pricing:**
- $5 free credit per month (enough for testing)
- Then ~$5-10/month based on usage
- No credit card required to start

**What's Included:**
- ✅ Web hosting
- ✅ PostgreSQL database
- ✅ SSL certificate
- ✅ Auto-scaling
- ✅ Automatic deployments from Git

---

## 🔄 Auto-Deploy Updates

**Every time you push to GitHub:**

```powershell
cd d:\8.Attendtrack\attendance-tracker

# Make changes to your code
# ...

# Commit and push
git add .
git commit -m "Updated feature"
git push

# Railway automatically deploys! 🚀
```

---

## 🆘 Troubleshooting

### Deployment Failed

**Check build logs:**
1. Railway Dashboard → Your Service
2. Click "Deployments"
3. Click failed deployment
4. View logs

**Common issues:**
- Missing dependencies → Check package.json
- Database connection → Check environment variables
- Port binding → Make sure using ${{RAILWAY_PUBLIC_PORT}}

### Database Connection Error

**Verify variables are set:**
```env
DB_HOST=${{POSTGRES_HOST}}
DB_PORT=${{POSTGRES_PORT}}
DB_NAME=${{POSTGRES_DATABASE}}
DB_USER=${{POSTGRES_USER}}
DB_PASSWORD=${{POSTGRES_PASSWORD}}
```

### Application Crashes

**Check logs:**
1. View logs in Railway dashboard
2. Look for error messages
3. Common issues:
   - Missing .env variables
   - Database not connected
   - Port configuration

---

## 🎯 Your Deployment Checklist

Before going live:

- [ ] Code pushed to GitHub
- [ ] Railway project created
- [ ] PostgreSQL database added
- [ ] Environment variables configured
- [ ] Secrets generated (SESSION_SECRET, JWT_SECRET)
- [ ] Migrations run successfully
- [ ] Application deployed and running
- [ ] Health check endpoint working
- [ ] API endpoints responding
- [ ] Custom domain configured (optional)
- [ ] SSL certificate active
- [ ] Team has access to dashboard
- [ ] Monitoring set up

---

## 📞 Share Your API

Once deployed, share these URLs with your team:

```
🌐 Website: https://attendance.charusat.ac.in/

📊 API Base: https://attendance.charusat.ac.in/api/

💚 Health: https://attendance.charusat.ac.in/health

📖 Documentation: https://attendance.charusat.ac.in/
```

**Example API calls for frontend developers:**

```javascript
// Get all students
fetch('https://attendance.charusat.ac.in/api/students')
  .then(res => res.json())
  .then(data => console.log(data));

// Get student attendance
fetch('https://attendance.charusat.ac.in/api/attendance/student/1')
  .then(res => res.json())
  .then(data => console.log(data));

// Mark attendance
fetch('https://attendance.charusat.ac.in/api/attendance/mark', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    lecture_id: 1,
    marked_by: 1,
    attendanceRecords: [
      { student_id: 1, status: 'present' },
      { student_id: 2, status: 'absent' }
    ]
  })
});
```

---

## 🎉 Congratulations!

Your **CHARUSAT Attendance Tracker** is now:
- ✅ Live on the internet
- ✅ Accessible via public URL
- ✅ Secured with HTTPS/SSL
- ✅ Auto-scaling
- ✅ Monitoring enabled
- ✅ Auto-deploying from Git

**Start tracking attendance for CHARUSAT University!** 🎓

---

**Need help?** Check Railway documentation: https://docs.railway.app/
