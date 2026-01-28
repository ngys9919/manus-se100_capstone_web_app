# GitHub Secrets Configuration Guide

This guide explains how to set up GitHub secrets for CI/CD workflows.

## 🔐 Why Secrets Matter

GitHub secrets allow you to:
- Store sensitive credentials securely
- Keep API keys out of version control
- Automatically inject secrets into workflows
- Prevent accidental exposure of credentials

## 📋 Required Secrets

### Universal Secrets (Required for all deployments)

| Secret Name | Description | Where to Get |
|------------|-------------|--------------|
| `VITE_APP_ID` | Manus OAuth application ID | Manus dashboard |
| `VITE_ALPHA_VANTAGE_API_KEY` | Alpha Vantage API key | https://www.alphavantage.co/api/ |

### Railway Deployment Secrets

| Secret Name | Description | Where to Get |
|------------|-------------|--------------|
| `RAILWAY_TOKEN` | Railway API token | https://railway.app/account/tokens |

### Render Deployment Secrets

| Secret Name | Description | Where to Get |
|------------|-------------|--------------|
| `RENDER_SERVICE_ID` | Your Render service ID | Render dashboard (service settings) |
| `RENDER_API_KEY` | Render API key | https://dashboard.render.com/web/api-keys |
| `RENDER_SERVICE_URL` | Your deployed service URL | Render dashboard |

### Vercel Deployment Secrets

| Secret Name | Description | Where to Get |
|------------|-------------|--------------|
| `VERCEL_TOKEN` | Vercel authentication token | https://vercel.com/account/tokens |
| `VERCEL_ORG_ID` | Your Vercel organization ID | Vercel dashboard settings |
| `VERCEL_PROJECT_ID` | Your Vercel project ID | Vercel project settings |

## 🚀 Step-by-Step Setup

### Step 1: Navigate to GitHub Secrets

1. Go to your GitHub repository
2. Click **Settings** (top menu)
3. Click **Secrets and variables** (left sidebar)
4. Click **Actions**

### Step 2: Add Universal Secrets

#### Add VITE_APP_ID

1. Click **New repository secret**
2. Name: `VITE_APP_ID`
3. Value: Your Manus app ID
4. Click **Add secret**

#### Add VITE_ALPHA_VANTAGE_API_KEY

1. Click **New repository secret**
2. Name: `VITE_ALPHA_VANTAGE_API_KEY`
3. Value: Your Alpha Vantage API key
4. Click **Add secret**

### Step 3: Add Deployment-Specific Secrets

Choose your deployment platform and follow the corresponding section.

#### For Railway Deployment

1. **Get Railway Token:**
   - Visit https://railway.app/account/tokens
   - Click "Create new token"
   - Copy the token

2. **Add to GitHub:**
   - Click **New repository secret**
   - Name: `RAILWAY_TOKEN`
   - Value: Paste your Railway token
   - Click **Add secret**

#### For Render Deployment

1. **Get Render Service ID:**
   - Go to https://dashboard.render.com
   - Click on your service
   - Copy the service ID from URL (srv_xxxxx)

2. **Get Render API Key:**
   - Go to https://dashboard.render.com/web/api-keys
   - Click "Create API Key"
   - Copy the key

3. **Get Service URL:**
   - From your Render service dashboard
   - Copy the service URL

4. **Add to GitHub:**
   - Add `RENDER_SERVICE_ID` secret
   - Add `RENDER_API_KEY` secret
   - Add `RENDER_SERVICE_URL` secret

#### For Vercel Deployment

1. **Get Vercel Token:**
   - Visit https://vercel.com/account/tokens
   - Click "Create"
   - Select "Full Access"
   - Copy the token

2. **Get Organization ID:**
   - Go to https://vercel.com/account/settings
   - Copy your Team ID or Organization ID

3. **Get Project ID:**
   - Go to your project settings
   - Copy the Project ID

4. **Add to GitHub:**
   - Add `VERCEL_TOKEN` secret
   - Add `VERCEL_ORG_ID` secret
   - Add `VERCEL_PROJECT_ID` secret

## ✅ Verification Checklist

After adding secrets, verify:

- [ ] All required secrets are added
- [ ] Secret names match exactly (case-sensitive)
- [ ] Secret values are correct (no extra spaces)
- [ ] Secrets are visible in GitHub settings
- [ ] No secrets are committed to git

## 🔄 Using Secrets in Workflows

Secrets are automatically available in workflows:

```yaml
env:
  VITE_APP_ID: ${{ secrets.VITE_APP_ID }}
  VITE_ALPHA_VANTAGE_API_KEY: ${{ secrets.VITE_ALPHA_VANTAGE_API_KEY }}
```

## 🔐 Security Best Practices

1. **Never commit secrets** to git
2. **Use strong, unique tokens** for each service
3. **Rotate tokens regularly** (every 90 days)
4. **Limit token permissions** to minimum required
5. **Delete unused tokens** immediately
6. **Monitor secret usage** in GitHub logs
7. **Use environment-specific secrets** when possible

## 🚨 If a Secret is Compromised

1. **Immediately revoke** the compromised secret
2. **Generate a new secret** on the service platform
3. **Update the GitHub secret** with new value
4. **Monitor for unauthorized access**
5. **Review workflow logs** for suspicious activity

## 🔍 Troubleshooting

### Workflow fails with "Secret not found"
- Check secret name is spelled correctly
- Verify secret is added to the repository
- Ensure you're using `${{ secrets.SECRET_NAME }}` syntax

### Workflow fails with "Invalid credentials"
- Verify secret value is correct
- Check token hasn't expired
- Ensure token has required permissions

### Can't find my API key
- Check email for API key confirmation
- Visit service dashboard to regenerate
- Ensure you copied the entire key

## 📝 Secret Rotation Schedule

Recommended rotation schedule:

| Secret | Rotation Frequency |
|--------|-------------------|
| API Keys | Every 90 days |
| Tokens | Every 90 days |
| Database passwords | Every 180 days |
| OAuth credentials | As needed |

## 🎯 Next Steps

1. Add all required secrets
2. Verify secrets are correctly configured
3. Push to main branch to trigger workflow
4. Monitor workflow execution in GitHub Actions
5. Verify deployment succeeds

---

**Last Updated**: January 28, 2026
