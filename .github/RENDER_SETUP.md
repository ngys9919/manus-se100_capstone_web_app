# Render Deployment Setup Guide

Complete step-by-step guide to deploy SE100 Capstone to Render with GitHub Actions CI/CD.

## 📋 Prerequisites

- Render account (free tier available at https://render.com)
- GitHub repository with CI/CD workflows
- GitHub Personal Access Token with `workflow` scope
- Alpha Vantage API key

## 🚀 Step 1: Create Render Account

1. Visit https://render.com
2. Click **"Sign Up"**
3. Choose **"Sign up with GitHub"** (recommended)
4. Authorize Render to access your GitHub account
5. Complete account setup

## 🔧 Step 2: Create Render Web Service

### 2.1 Connect GitHub Repository

1. Go to https://dashboard.render.com
2. Click **"New +"** button
3. Select **"Web Service"**
4. Click **"Connect a repository"**
5. Search for `manus-se100_capstone_web_app`
6. Click **"Connect"**

### 2.2 Configure Web Service

**Basic Settings:**
- **Name**: `se100-capstone`
- **Environment**: `Node`
- **Region**: Choose closest to your users (e.g., `Singapore`, `US East`)
- **Branch**: `main`
- **Build Command**: `pnpm install && pnpm build`
- **Start Command**: `node dist/index.js`

**Plan:**
- Select **"Free"** tier for testing
- Upgrade to **"Standard"** ($7/month) for production

### 2.3 Set Environment Variables

Click **"Environment"** and add these variables:

```
VITE_APP_TITLE=SE100 Capstone - Financial Overview
VITE_APP_ID=your_app_id
VITE_ALPHA_VANTAGE_API_KEY=your_alpha_vantage_key
JWT_SECRET=generate_a_random_string
DATABASE_URL=your_database_url
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://manus.im/oauth
```

**Note**: For DATABASE_URL, you can:
- Use Render's PostgreSQL (recommended)
- Use external MySQL database
- Use free tier database

### 2.4 Create Database (Optional but Recommended)

1. Click **"New +"** → **"PostgreSQL"**
2. Name: `se100-capstone-db`
3. Region: Same as web service
4. PostgreSQL Version: Latest
5. Click **"Create Database"**
6. Copy the connection string
7. Add to web service as `DATABASE_URL`

### 2.5 Deploy

1. Click **"Create Web Service"**
2. Wait for initial deployment (3-5 minutes)
3. Note your service URL (e.g., `https://se100-capstone.onrender.com`)

## 🔑 Step 3: Get Render API Credentials

### 3.1 Get API Key

1. Go to https://dashboard.render.com/web/api-keys
2. Click **"Create API Key"**
3. Name: `GitHub Actions`
4. Copy the API key

### 3.2 Get Service ID

1. Go to your web service dashboard
2. Look at the URL: `https://dashboard.render.com/web/srv_xxxxx`
3. Copy the service ID (e.g., `srv_xxxxx`)

### 3.3 Get Service URL

1. From your web service dashboard
2. Copy the service URL (e.g., `se100-capstone.onrender.com`)

## 🔐 Step 4: Add GitHub Secrets

1. Go to your GitHub repository
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Add these secrets:

### Universal Secrets

```
VITE_APP_ID=your_app_id
VITE_ALPHA_VANTAGE_API_KEY=your_alpha_vantage_key
```

### Render-Specific Secrets

```
RENDER_SERVICE_ID=srv_xxxxx
RENDER_API_KEY=your_render_api_key
RENDER_SERVICE_URL=se100-capstone.onrender.com
```

## ✅ Step 5: Verify Setup

### 5.1 Test CI Workflow

1. Go to your GitHub repository
2. Click **"Actions"** tab
3. You should see workflow runs
4. Check that **"CI - Test & Lint"** workflow passes

### 5.2 Test Deployment

1. Push a small change to `main` branch
2. Go to **"Actions"** tab
3. Monitor the **"Deploy to Render"** workflow
4. Wait for deployment to complete
5. Visit your Render service URL to verify

## 🔄 Continuous Deployment Flow

```
1. Push code to main branch
   ↓
2. GitHub Actions triggers CI workflow
   ├─ Install dependencies
   ├─ Run linter
   ├─ Run type checks
   ├─ Run tests
   └─ Build application
   ↓
3. If CI passes, Deploy workflow triggers
   ├─ Build application
   ├─ Push to Render
   └─ Render deploys automatically
   ↓
4. Application live at your Render URL
```

## 📊 Monitoring Deployments

### In GitHub

1. Go to **Actions** tab
2. Click on workflow run
3. View logs for each step
4. See deployment status

### In Render

1. Go to https://dashboard.render.com
2. Click your web service
3. View **"Logs"** tab for application output
4. View **"Events"** tab for deployment history
5. View **"Metrics"** tab for performance

## 🚨 Troubleshooting

### Deployment fails with "Build failed"

**Check:**
- Build command is correct: `pnpm install && pnpm build`
- All dependencies are specified in `package.json`
- Environment variables are set correctly
- Node version is compatible (22.x)

**Solution:**
- Check Render logs for specific error
- Fix the error locally and test
- Push fix to main branch

### Deployment fails with "Health check failed"

**Check:**
- Start command is correct: `node dist/index.js`
- Application listens on port 3000 or uses `PORT` env variable
- Application starts without errors

**Solution:**
- Check Render logs for startup errors
- Verify application runs locally
- Add health check endpoint if needed

### Application crashes after deployment

**Check:**
- All environment variables are set
- Database connection is working
- API keys are valid
- Port is not hardcoded

**Solution:**
- Check Render logs for error messages
- Verify environment variables in Render dashboard
- Test database connection
- Check for port conflicts

### GitHub Actions workflow not triggering

**Check:**
- You pushed to `main` branch
- Workflow file exists in `.github/workflows/`
- Workflow file has correct syntax
- GitHub secrets are configured

**Solution:**
- Check GitHub Actions tab for errors
- Verify workflow file YAML syntax
- Ensure secrets are added
- Try manual workflow dispatch

## 📈 Performance Optimization

### For Free Tier

- Application spins down after 15 minutes of inactivity
- Cold start takes 30-60 seconds
- Limited to 0.5GB RAM
- Good for development/testing

### For Production (Standard Plan)

- Always-on instances
- 1GB RAM
- Better performance
- $7/month

### Recommendations

1. **Development**: Use free tier
2. **Production**: Use Standard plan ($7/month)
3. **Database**: Use Render PostgreSQL ($15/month)
4. **Total Cost**: ~$22/month for production

## 🔄 Redeployment

### Manual Redeployment

1. Go to Render dashboard
2. Click your web service
3. Click **"Manual Deploy"** button
4. Select branch (`main`)
5. Click **"Deploy"**

### Automatic Redeployment

Happens automatically when:
- You push to `main` branch
- GitHub Actions CI passes
- Deploy workflow triggers

## 📝 Environment Variables Reference

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_APP_TITLE` | App title | SE100 Capstone |
| `VITE_APP_ID` | Manus app ID | your_app_id |
| `VITE_ALPHA_VANTAGE_API_KEY` | Stock API key | your_api_key |
| `JWT_SECRET` | JWT signing secret | random_string_32_chars |
| `DATABASE_URL` | Database connection | postgresql://... |
| `OAUTH_SERVER_URL` | OAuth server URL | https://api.manus.im |
| `VITE_OAUTH_PORTAL_URL` | OAuth portal URL | https://manus.im/oauth |

## 🎯 Next Steps

1. ✅ Create Render account
2. ✅ Create web service
3. ✅ Get API credentials
4. ✅ Add GitHub secrets
5. ✅ Push to main branch
6. ✅ Monitor deployment
7. ✅ Verify application is live

## 📞 Support

- **Render Docs**: https://render.com/docs
- **Render Support**: https://render.com/support
- **GitHub Actions**: https://docs.github.com/en/actions

---

**Last Updated**: January 28, 2026

**Status**: Ready for deployment ✅
