# CI/CD Deployment Guide

This document explains the GitHub Actions CI/CD pipeline for the SE100 Capstone application.

## 📋 Overview

The project includes automated workflows for:
- **Testing & Linting** (CI workflow)
- **Deployment to Railway** (Full-stack)
- **Deployment to Render** (Full-stack)
- **Deployment to Vercel** (Frontend only)
- **Security Scanning** (Vulnerability checks)

## 🔄 Workflow Triggers

### CI Workflow (`ci.yml`)
**Triggers on:**
- Push to `main` or `develop` branches
- Pull requests to `main` or `develop` branches

**Steps:**
1. Install dependencies
2. Run linter
3. Run type checking
4. Run tests
5. Build application
6. Upload build artifacts

### Deployment Workflows
**Triggers on:**
- Push to `main` branch (automatic)
- Manual trigger via GitHub Actions UI (`workflow_dispatch`)

## 🚀 Deployment Options

### Option 1: Railway (Recommended for Full-Stack)

**What it does:**
- Deploys entire application (frontend + backend)
- Manages database migrations
- Handles environment variables
- Provides automatic SSL/HTTPS

**Setup:**
1. Create Railway account at https://railway.app
2. Create a new project
3. Add secrets to GitHub:
   - `RAILWAY_TOKEN`: Your Railway API token
   - `VITE_APP_ID`: Your app ID
   - `VITE_ALPHA_VANTAGE_API_KEY`: Alpha Vantage API key

**Cost:** $5-50/month depending on usage

**Workflow file:** `.github/workflows/deploy-railway.yml`

### Option 2: Render (Alternative Full-Stack)

**What it does:**
- Deploys entire application
- Manages database
- Provides free tier option
- Good for learning/small projects

**Setup:**
1. Create Render account at https://render.com
2. Create a new web service
3. Add secrets to GitHub:
   - `RENDER_SERVICE_ID`: Your service ID
   - `RENDER_API_KEY`: Your API key
   - `RENDER_SERVICE_URL`: Your service URL

**Cost:** Free tier available, paid plans start at $7/month

**Workflow file:** `.github/workflows/deploy-render.yml`

### Option 3: Vercel (Frontend Only)

**What it does:**
- Deploys React frontend only
- Requires separate backend deployment
- Excellent for static/SPA applications
- Free tier available

**Setup:**
1. Create Vercel account at https://vercel.com
2. Create a new project
3. Add secrets to GitHub:
   - `VERCEL_TOKEN`: Your Vercel token
   - `VERCEL_ORG_ID`: Your organization ID
   - `VERCEL_PROJECT_ID`: Your project ID

**Cost:** Free tier available, paid plans start at $20/month

**Workflow file:** `.github/workflows/deploy-vercel.yml`

**Note:** You'll need to deploy the backend separately (Railway, Render, or other service)

## 🔐 GitHub Secrets Setup

### Required Secrets for All Deployments

1. **Go to GitHub Repository Settings**
   - Click "Settings" → "Secrets and variables" → "Actions"

2. **Add these secrets:**

```
VITE_APP_ID=your_app_id
VITE_ALPHA_VANTAGE_API_KEY=your_alpha_vantage_key
```

### For Railway Deployment

```
RAILWAY_TOKEN=your_railway_token
```

Get token from: https://railway.app/account/tokens

### For Render Deployment

```
RENDER_SERVICE_ID=srv_xxxxx
RENDER_API_KEY=your_render_api_key
RENDER_SERVICE_URL=your-service.onrender.com
```

### For Vercel Deployment

```
VERCEL_TOKEN=your_vercel_token
VERCEL_ORG_ID=your_org_id
VERCEL_PROJECT_ID=your_project_id
```

## 🔄 Workflow Status

View workflow status in GitHub:
1. Go to your repository
2. Click "Actions" tab
3. See all workflow runs and their status

## 📊 Deployment Status Checks

Each workflow includes:
- ✅ **Type checking** - TypeScript compilation
- ✅ **Linting** - Code quality checks
- ✅ **Testing** - Unit test execution
- ✅ **Building** - Production build verification
- ✅ **Deployment** - Actual deployment to target platform
- ✅ **Verification** - Health checks after deployment

## 🚨 Troubleshooting

### Workflow fails on "Install dependencies"
- Check `pnpm-lock.yaml` is committed
- Ensure `package.json` is valid
- Run `pnpm install` locally to verify

### Deployment fails with "Authentication error"
- Verify GitHub secrets are correctly set
- Check token hasn't expired
- Ensure token has required permissions

### Build fails with "Environment variables not found"
- Add missing secrets to GitHub
- Check secret names match workflow references
- Verify secrets are available to the branch

### Tests fail in CI but pass locally
- Check Node.js version matches (22.x)
- Verify all dependencies are installed
- Check for environment-specific code

## 📝 Environment Variables

### Frontend Environment Variables
```
VITE_APP_TITLE=SE100 Capstone - Financial Overview
VITE_APP_ID=your_app_id
VITE_ALPHA_VANTAGE_API_KEY=your_api_key
VITE_OAUTH_PORTAL_URL=https://manus.im/oauth
```

### Backend Environment Variables
```
DATABASE_URL=mysql://user:password@host:3306/db
JWT_SECRET=your_jwt_secret
VITE_APP_ID=your_app_id
```

## 🔄 Manual Deployment

To manually trigger a deployment:

1. Go to "Actions" tab
2. Select the deployment workflow (e.g., "Deploy to Railway")
3. Click "Run workflow"
4. Select branch (main)
5. Click "Run workflow"

## 📈 Monitoring Deployments

### Railway
- Dashboard: https://railway.app/dashboard
- View logs and metrics
- Monitor resource usage

### Render
- Dashboard: https://dashboard.render.com
- View deployment logs
- Monitor service health

### Vercel
- Dashboard: https://vercel.com/dashboard
- View deployment logs
- Monitor analytics

## 🔐 Security Scanning

The `security.yml` workflow runs:
- **Trivy** - Container/dependency vulnerability scanning
- **npm audit** - Package vulnerability checking
- **TruffleHog** - Secret detection

Runs weekly and on every push to main/develop.

## 💡 Best Practices

1. **Always test locally** before pushing
2. **Use feature branches** for development
3. **Create pull requests** for code review
4. **Monitor deployments** after pushing to main
5. **Keep secrets secure** - never commit them
6. **Review workflow logs** if deployment fails
7. **Update dependencies** regularly
8. **Use semantic versioning** for releases

## 🎯 Next Steps

1. Choose your deployment platform (Railway, Render, or Vercel)
2. Create account on chosen platform
3. Add required GitHub secrets
4. Push to main branch to trigger deployment
5. Monitor deployment status in GitHub Actions
6. Verify application is running on deployed URL

## 📞 Support

For issues with:
- **GitHub Actions**: Check GitHub documentation
- **Railway**: Visit https://railway.app/support
- **Render**: Visit https://render.com/docs
- **Vercel**: Visit https://vercel.com/docs

---

**Last Updated**: January 28, 2026
