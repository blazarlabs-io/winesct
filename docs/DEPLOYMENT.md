# Deployment Guide - Wine Traceability Platform

## Production Deployment Guide

This guide will help you deploy the Wine Traceability Platform to a production environment.

## Table of Contents

1. [Production Preparation](#production-preparation)
2. [Deployment on Vercel](#deployment-on-vercel)
3. [Deployment on Netlify](#deployment-on-netlify)
4. [Deployment on AWS Amplify](#deployment-on-aws-amplify)
5. [Self-Hosted Deployment](#self-hosted-deployment)
6. [Firebase Configuration for Production](#firebase-configuration-for-production)
7. [Domain Configuration](#domain-configuration)
8. [Post-Deployment](#post-deployment)
9. [Monitoring and Maintenance](#monitoring-and-maintenance)

## Production Preparation

### 1. Review Code

Before deploying, make sure to:

```bash
# Run linter
npm run lint

# Verify TypeScript types
npm run type-check  # If configured

# Run local build
npm run build

# Verify the build is successful
npm run start
```

### 2. Optimize Environment Variables

Create a `.env.production` file (or configure on your platform):

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=your_production_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=tu-proyecto-prod.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=tu-proyecto-prod-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=tu-proyecto-prod.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
NEXT_PUBLIC_BASE_URL=https://tu-dominio.com
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=tu_google_maps_key_produccion
```

### 3. Update Next.js Configuration

Review `next.config.ts` to ensure production configuration:

```typescript
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Production configurations
  output: "standalone", // For self-hosted
  // Other configurations
};

module.exports = nextConfig;
```

### 4. Prepare Database

- **Create separate Firebase project** for production (recommended)
- Or configure production environment in the same project
- Configure Firestore rules for production
- Configure Storage rules for production

## Deployment on Vercel

### 1. Prepare Repository

Make sure your code is on GitHub, GitLab, or Bitbucket.

### 2. Connect to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Sign in with your account
3. Click **"Add New Project"**
4. Import your repository

### 3. Configure Project

**Framework Preset**: Next.js (automatically detected)

**Build Settings**:

- Build Command: `npm run build`
- Output Directory: `.next` (automático)
- Install Command: `npm install`

### 4. Configure Environment Variables

In **Settings > Environment Variables**, add all variables:

```
NEXT_PUBLIC_FIREBASE_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
NEXT_PUBLIC_FIREBASE_PROJECT_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID
NEXT_PUBLIC_BASE_URL
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
```

**Select**: Production, Preview, Development (as needed)

### 5. Deploy

1. Click **"Deploy"**
2. Wait for the build to complete
3. Verify the deployment at the provided URL

### 6. Configure Custom Domain

1. Go to **Settings > Domains**
2. Add your domain
3. Follow DNS instructions
4. Wait for the domain to be verified

### 7. Configure CI/CD

Vercel automatically deploys on each push to:

- `main` branch → Production
- Other branches → Preview deployments

## Deployment on Netlify

### 1. Prepare Build

Netlify requires additional configuration. Create `netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = ".next"

[[plugins]]
  package = "@netlify/plugin-nextjs"

[build.environment]
  NODE_VERSION = "20"
```

### 2. Connect Repository

1. Go to [netlify.com](https://netlify.com)
2. Sign in
3. Click **"Add new site" > "Import an existing project"**
4. Connect your repository

### 3. Configure Build

**Build settings**:

- Build command: `npm run build`
- Publish directory: `.next`

### 4. Configure Environment Variables

In **Site settings > Environment variables**, add all variables.

### 5. Deploy

1. Click **"Deploy site"**
2. Wait for the build to complete
3. Verify the deployment

### 6. Configure Domain

1. Go to **Domain settings**
2. Add your custom domain
3. Configure DNS according to instructions

## Deployment on AWS Amplify

### 1. Prepare Repository

Make sure your code is on GitHub, GitLab, Bitbucket, or CodeCommit.

### 2. Connect to Amplify

1. Go to [AWS Amplify Console](https://console.aws.amazon.com/amplify)
2. Click **"New app" > "Host web app"**
3. Connect your repository

### 3. Configure Build

**Build settings** (amplify.yml):

```yaml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - npm install
    build:
      commands:
        - npm run build
  artifacts:
    baseDirectory: .next
    files:
      - "**/*"
  cache:
    paths:
      - node_modules/**/*
      - .next/cache/**/*
```

### 4. Configure Environment Variables

In **App settings > Environment variables**, add all variables.

### 5. Deploy

1. Click **"Save and deploy"**
2. Wait for the build to complete
3. Verify the deployment

## Self-Hosted Deployment

### Option 1: Docker

**Dockerfile**:

```dockerfile
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

**Build and run**:

```bash
docker build -t winesct .
docker run -p 3000:3000 --env-file .env.production winesct
```

### Option 2: Node.js Server

**Requirements**:

- Node.js 20.9.0+
- PM2 (recommended for production)

**Process**:

```bash
# On the server
git clone <repository>
cd winesct
npm install
npm run build

# Con PM2
npm install -g pm2
pm2 start npm --name "winesct" -- start
pm2 save
pm2 startup
```

**Nginx reverse proxy**:

```nginx
server {
    listen 80;
    server_name tu-dominio.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Firebase Configuration for Production

### 1. Create Production Project

1. In Firebase Console, create a new project for production
2. Or configure production environment in the existing project

### 2. Configure Authentication

1. Go to **Authentication > Sign-in method**
2. Enable **Email/Password**
3. Configure authorized domains:
   - Add your production domain
   - Remove `localhost` (only for development)

### 3. Configure Firestore Rules (Production)

Update the rules for production:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Stricter rules for production
    // ... (see firestore.rules for complete example)
  }
}
```

### 4. Configure Storage Rules (Production)

Update the rules for production:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;  // Public read for images
      allow write: if request.auth != null &&
                     request.resource.size < 5 * 1024 * 1024;  // 5MB max
    }
  }
}
```

### 5. Configure CORS

Configure CORS for your production domain:

```bash
gsutil cors set cors.json gs://tu-proyecto-prod.appspot.com
```

`cors.json`:

```json
[
  {
    "origin": ["https://tu-dominio.com"],
    "method": ["GET", "POST", "PUT", "DELETE"],
    "maxAgeSeconds": 3600
  }
]
```

## Domain Configuration

### 1. Get SSL Certificate

**Vercel/Netlify**: Automatic SSL with Let's Encrypt

**Self-hosted**: Use Let's Encrypt with Certbot:

```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### 2. Configure DNS

**A Record** (if necessary):

```
@    A    SERVER_IP
```

**CNAME** (for Vercel/Netlify):

```
@    CNAME    cname.vercel-dns.com
```

### 3. Verify Configuration

1. Wait for DNS to propagate (can take up to 48 hours)
2. Verify that the domain works
3. Verify that SSL is active

## Post-Deployment

### 1. Verify Functionality

- [ ] Homepage loads correctly
- [ ] User registration works
- [ ] Login works
- [ ] Winery form works
- [ ] Wine form works
- [ ] Google Maps loads correctly
- [ ] Image upload works
- [ ] QR code generation works
- [ ] Public explorer works

### 2. Configure Monitoring

**Vercel Analytics**:

- Activate in Vercel Dashboard

**Sentry** (optional):

- Configure Sentry for error tracking
- Add `@sentry/nextjs`

### 3. Configure Backups

**Firestore**:

- Configure automatic backups in Firebase Console
- Or use periodic export scripts

**Storage**:

- Consider Storage replication
- Configure lifecycle policies

### 4. Configure Alerts

- Configure error alerts (Sentry, Vercel, etc.)
- Configure Firebase usage alerts
- Configure Google Maps API usage alerts

## Monitoring and Maintenance

### Metrics to Monitor

1. **Performance**:

   - Page load time
   - Server response time
   - LCP, FID, CLS (Core Web Vitals)

2. **Resource Usage**:

   - Firebase usage (reads, writes)
   - Google Maps API usage
   - Storage usage

3. **Errors**:
   - JavaScript errors
   - API errors
   - Firebase errors

### Updates

**Dependencies**:

```bash
npm outdated
npm update
```

**Next.js**:

```bash
npm install next@latest
```

**Firebase**:

```bash
npm install firebase@latest
```

### Regular Maintenance

1. **Review logs** weekly
2. **Update dependencies** monthly
3. **Review security** quarterly
4. **Optimize performance** as needed
5. **Backup data** regularly

## Scalability

### Considerations

1. **Firestore**: Consider sharding for large volumes
2. **Storage**: Configure CDN for images
3. **Caching**: Implement strategic caching
4. **Rate Limiting**: Implement rate limiting in APIs

### Optimizations

1. **Image Optimization**: Use Next.js Image component
2. **Code Splitting**: Already implemented with dynamic imports
3. **Caching**: Configure appropriate cache headers
4. **CDN**: Use CDN for static assets

## Rollback

### Vercel

1. Go to **Deployments**
2. Select the previous deployment
3. Click **"Promote to Production"**

### Self-hosted

```bash
# With Git
git checkout <previous-commit>
npm run build
pm2 restart winesct

# With Docker
docker run -p 3000:3000 winesct:<previous-tag>
```

## Deployment Checklist

- [ ] Code reviewed and tested
- [ ] Local build successful
- [ ] Environment variables configured
- [ ] Firebase configured for production
- [ ] Google Maps API Key configured
- [ ] Domain configured
- [ ] SSL active
- [ ] Functionality verified
- [ ] Monitoring configured
- [ ] Backups configured
- [ ] Documentation updated

---

**Last updated**: 2024

For more information, consult the [Setup Guide](./SETUP.md) and the [Architecture Documentation](./ARCHITECTURE.md).
