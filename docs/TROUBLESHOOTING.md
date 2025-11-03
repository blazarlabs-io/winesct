# Troubleshooting Guide - Wine Traceability Platform

## Problem Solving Guide

This guide will help you resolve common problems that may arise during development, configuration, or use of the Wine Traceability Platform.

## Table of Contents

1. [Installation Problems](#installation-problems)
2. [Firebase Problems](#firebase-problems)
3. [Google Maps Problems](#google-maps-problems)
4. [Authentication Problems](#authentication-problems)
5. [Data Problems](#data-problems)
6. [Build Problems](#build-problems)
7. [Performance Problems](#performance-problems)
8. [UI Problems](#ui-problems)
9. [Deployment Problems](#deployment-problems)

## Installation Problems

### Error: "Cannot find module"

**Symptoms**: Error when running `npm install` or when starting the application.

**Solutions**:

1. **Clean node_modules and reinstall**:

```bash
rm -rf node_modules package-lock.json
npm install
```

2. **Verify Node.js version**:

```bash
node --version  # Must be 20.9.0 or higher
```

3. **Update npm**:

```bash
npm install -g npm@latest
```

4. **Verify package.json**: Make sure all dependencies are listed correctly.

### Error: "Module not found" after installing

**Symptoms**: The module was installed but cannot be found.

**Solutions**:

1. **Verify import path**:

```typescript
// Incorrecto
import { something } from "firebase/firestore";

// Correcto
import { something } from "@/lib/firebase/firestore";
```

2. **Verify tsconfig.json**: Make sure paths are configured:

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

3. **Restart development server**:

```bash
# Stop server (Ctrl+C)
npm run dev
```

### Error: "Permission denied" on npm install

**Symptoms**: Permission error when installing packages.

**Solutions**:

1. **Don't use sudo** (recommended):

```bash
# Use nvm to manage Node.js
nvm install 20
nvm use 20
```

2. **Or change permissions** (if necessary):

```bash
sudo chown -R $(whoami) ~/.npm
```

## Firebase Problems

### Error: "Firebase: Error (auth/configuration-not-found)"

**Symptoms**: Firebase cannot be initialized.

**Solutions**:

1. **Verify environment variables**:

```bash
# Verify that .env.local exists
cat .env.local

# Verify that all variables are present
# NEXT_PUBLIC_FIREBASE_API_KEY
# NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
# NEXT_PUBLIC_FIREBASE_PROJECT_ID
# etc.
```

2. **Verify NEXT*PUBLIC* prefix**:

   - All Firebase variables must have the `NEXT_PUBLIC_` prefix

3. **Restart server**:

```bash
npm run dev
```

4. **Verify configuration in Firebase Console**:
   - Make sure the Firebase project exists
   - Verify that credentials are correct

### Error: "Permission denied" in Firestore

**Symptoms**: Cannot read or write to Firestore.

**Solutions**:

1. **Verify Firestore rules**:
   - Go to Firebase Console > Firestore Database > Rules
   - Verify that rules allow the operation
   - For development, you can use temporary rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true; // Solo para desarrollo
    }
  }
}
```

2. **Verify authentication**:

   - Make sure you're authenticated
   - Verify that the authentication token is valid

3. **Verify user permissions**:
   - Verify that the user has the necessary permissions in Firestore

### Error: "Storage permission denied"

**Symptoms**: Cannot upload images to Firebase Storage.

**Solutions**:

1. **Verify Storage rules**:
   - Go to Firebase Console > Storage > Rules
   - Verify that rules allow writing:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

2. **Verify authentication**:

   - Make sure you're authenticated before uploading files

3. **Verify file size**:
   - Make sure the file doesn't exceed the limit (5MB recommended)

### Error: "Quota exceeded" in Firebase

**Symptoms**: Firebase rejects operations due to quota limit.

**Solutions**:

1. **Verify usage in Firebase Console**:

   - Go to Firebase Console > Usage and billing
   - Review current usage

2. **Optimize queries**:

   - Limit query results
   - Use pagination
   - Implement cache when possible

3. **Update Firebase plan**:
   - If necessary, upgrade to Blaze plan (pay-as-you-go)

## Google Maps Problems

### Error: "Google Maps API key not found"

**Symptoms**: Map doesn't load.

**Solutions**:

1. **Verify environment variable**:

```bash
# Verify that NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is configured
echo $NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
```

2. **Verify that the API is enabled**:

   - Go to Google Cloud Console
   - APIs & Services > Library
   - Search for "Maps JavaScript API"
   - Make sure it's enabled

3. **Verify API Key restrictions**:

   - Go to APIs & Services > Credentials
   - Select your API Key
   - Verify that restrictions allow your domain

4. **Restart server**:

```bash
npm run dev
```

### Error: "This API key is not authorized"

**Symptoms**: Map doesn't load and authorization error appears.

**Solutions**:

1. **Verify API Key restrictions**:

   - Go to Google Cloud Console
   - APIs & Services > Credentials
   - Select your API Key
   - Verify that "Maps JavaScript API" is in the restrictions

2. **Verify authorized domains**:

   - Make sure your domain is in the allowed referrers list
   - For development: `localhost:3000/*`
   - For production: `your-domain.com/*`

3. **Verify billing**:
   - Google Maps requires billing configured
   - Go to Billing in Google Cloud Console

### Error: "Maps JavaScript API has not been used"

**Symptoms**: Map doesn't load even though the API Key is valid.

**Solutions**:

1. **Verify that the API is enabled**:

   - Go to Google Cloud Console
   - APIs & Services > Enabled APIs
   - Make sure "Maps JavaScript API" is enabled

2. **Verify that the project is correct**:
   - Make sure to use the same project in Firebase and Google Cloud

## Authentication Problems

### Error: "User not found" or "Invalid credentials"

**Symptoms**: Cannot log in.

**Solutions**:

1. **Verify that the user exists**:

   - Go to Firebase Console > Authentication
   - Verify that the user is registered

2. **Verify email/password**:

   - Make sure to use the correct credentials
   - Verify there are no extra spaces

3. **Verify that Email/Password is enabled**:
   - Go to Firebase Console > Authentication > Sign-in method
   - Make sure "Email/Password" is enabled

### Error: "Too many requests"

**Symptoms**: Firebase rejects login attempts.

**Solutions**:

1. **Wait**: Firebase implements rate limiting

   - Wait a few minutes before trying again

2. **Verify attempts**:

   - Check if there's suspicious activity in Firebase Console

3. **Contact support**:
   - If the problem persists, contact Firebase Support

### Error: "Token expired" or "Invalid token"

**Symptoms**: User is unexpectedly logged out.

**Solutions**:

1. **Implement refresh token**:

```typescript
import { onAuthStateChanged } from "firebase/auth";

onAuthStateChanged(auth, async (user) => {
  if (user) {
    // Refresh token if necessary
    const token = await user.getIdToken(true);
  }
});
```

2. **Verify token expiration**:
   - Firebase tokens expire after 1 hour
   - Implement automatic refresh

## Data Problems

### Data not saving in Firestore

**Symptoms**: Data doesn't save after submit.

**Solutions**:

1. **Verify Firestore rules**:

   - Make sure rules allow writing

2. **Verify authentication**:

   - Make sure you're authenticated

3. **Verify errors in console**:

   - Open browser console (F12)
   - Review Firebase errors

4. **Verify data validation**:
   - Make sure data passes Zod validation

### Duplicate data

**Symptoms**: Duplicate documents are created.

**Solutions**:

1. **Use unique IDs**:

```typescript
import { v4 as uuidv4 } from "uuid";

const wineId = uuidv4();
```

2. **Verify before creating**:

```typescript
const existingWine = await getWineByUPC(upc);
if (existingWine) {
  throw new Error("Wine with this UPC already exists");
}
```

### Slow queries

**Symptoms**: Firestore queries take a long time.

**Solutions**:

1. **Create indexes**:

   - Firebase will tell you which indexes you need
   - Follow the links in errors

2. **Limit results**:

```typescript
const winesRef = collection(db, "wines");
const q = query(winesRef, limit(20));
```

3. **Use pagination**:

```typescript
const q = query(winesRef, startAfter(lastDoc), limit(20));
```

## Build Problems

### Error: "Build failed"

**Symptoms**: `npm run build` fails.

**Solutions**:

1. **Verify TypeScript errors**:

```bash
npm run type-check  # If configured
```

2. **Verify ESLint errors**:

```bash
npm run lint
```

3. **Clean previous build**:

```bash
rm -rf .next
npm run build
```

4. **Verify dependencies**:

```bash
npm install
npm run build
```

### Error: "Module not found" in build

**Symptoms**: Build fails due to module not found.

**Solutions**:

1. **Verify imports**:

   - Make sure all imports are correct
   - Verify relative and absolute paths

2. **Verify that the module is installed**:

```bash
npm list <module-name>
```

3. **Reinstall dependencies**:

```bash
rm -rf node_modules package-lock.json
npm install
```

## Performance Problems

### Slow application

**Symptoms**: Application feels slow.

**Solutions**:

1. **Optimize images**:

   - Use Next.js Image component
   - Compress images before uploading
   - Use WebP formats

2. **Implement lazy loading**:

```typescript
import dynamic from "next/dynamic";

const LazyComponent = dynamic(() => import("./HeavyComponent"), {
  loading: () => <p>Loading...</p>,
});
```

3. **Optimize Firestore queries**:

   - Limit results
   - Use indexes
   - Implement cache

4. **Code splitting**:
   - Already implemented with dynamic imports
   - Verify it's being used correctly

### Slow image loading

**Symptoms**: Images take a long time to load.

**Solutions**:

1. **Use Next.js Image**:

```typescript
import Image from "next/image";

<Image
  src={imageUrl}
  alt="Description"
  width={800}
  height={800}
  loading="lazy"
/>;
```

2. **Optimize images**:

   - Compress before uploading
   - Use WebP formats
   - Reduce file size

3. **CDN for images**:
   - Firebase Storage already acts as CDN
   - Consider Cloudflare or another CDN

## UI Problems

### Styles not applying

**Symptoms**: Tailwind CSS doesn't work.

**Solutions**:

1. **Verify Tailwind configuration**:

   - Verify `tailwind.config.js` or `tailwind.config.ts`

2. **Verify style import**:

```typescript
// In app/globals.css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

3. **Restart server**:

```bash
npm run dev
```

### Components not rendering

**Symptoms**: Components don't appear.

**Solutions**:

1. **Verify errors in console**:

   - Open browser console (F12)
   - Review JavaScript errors

2. **Verify that the component is exported**:

```typescript
export default function MyComponent() {
  // ...
}
```

3. **Verify imports**:

```typescript
import MyComponent from "@/components/MyComponent";
```

## Deployment Problems

### Error on Vercel/Netlify

**Symptoms**: Deployment fails.

**Solutions**:

1. **Verify environment variables**:

   - Make sure all are configured
   - Verify that values are correct

2. **Verify local build**:

```bash
npm run build
```

3. **Review deployment logs**:
   - Go to the hosting platform
   - Review build logs

### Error: "Environment variables not found"

**Symptoms**: Environment variables are not available.

**Solutions**:

1. **Verify configuration**:

   - Go to Settings > Environment Variables
   - Make sure all are configured

2. **Verify NEXT*PUBLIC* prefix**:

   - All public variables must have this prefix

3. **Redeploy after changes**:
   - After adding variables, redeploy the project

## Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Google Maps API Documentation](https://developers.google.com/maps/documentation/javascript)

---

**Last updated**: 2024

If you don't find the solution here, consult:

- [Developer Guide](./DEVELOPER_GUIDE.md)
- [Architecture Documentation](./ARCHITECTURE.md)
- [Setup Guide](./SETUP.md)
