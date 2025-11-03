# Setup Guide - Wine Traceability Platform

## Complete Installation and Configuration Guide

This guide will help you set up the development environment for the Wine Traceability Platform from scratch.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Project Installation](#project-installation)
3. [Firebase Configuration](#firebase-configuration)
4. [Google Maps Configuration](#google-maps-configuration)
5. [Environment Variables](#environment-variables)
6. [Firestore Configuration](#firestore-configuration)
7. [Firebase Storage Configuration](#firebase-storage-configuration)
8. [Installation Verification](#installation-verification)
9. [Additional Configuration](#additional-configuration)

## Prerequisites

### Required Software

- **Node.js**: Version 20.9.0 or higher
  - Check version: `node --version`
  - Download: [nodejs.org](https://nodejs.org/)
- **npm**: Comes included with Node.js (version 10+)

  - Check version: `npm --version`

- **Git**: To clone the repository
  - Check version: `git --version`
  - Download: [git-scm.com](https://git-scm.com/)

### Required Accounts and Services

- **Firebase Account**: Free for development
  - Create account: [firebase.google.com](https://firebase.google.com/)
- **Google Cloud Account**: For Google Maps API
  - Create account: [cloud.google.com](https://cloud.google.com/)
  - You can use the same Google account as Firebase

### Code Editor (Recommended)

- **VS Code**: [code.visualstudio.com](https://code.visualstudio.com/)
- Recommended extensions:
  - ESLint
  - Prettier
  - TypeScript
  - Tailwind CSS IntelliSense

## Project Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd winesct
```

If you don't have access to the repository, create a new Next.js project:

```bash
npx create-next-app@latest winesct --typescript --tailwind --app
cd winesct
```

### 2. Install Dependencies

```bash
npm install
```

This will install all dependencies listed in `package.json`:

- Next.js 16.0.1
- React 19.2.0
- Firebase SDK
- shadcn/ui components
- And other necessary dependencies

### 3. Verify Installation

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. You should see the homepage (although without full functionality until Firebase is configured).

## Firebase Configuration

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** or **"Create project"**
3. Enter the project name (e.g., "winesct-dev")
4. Optionally, disable Google Analytics for development
5. Click **"Create project"**
6. Wait for the creation to complete

### 2. Register Web Application

1. In the Firebase dashboard, click the **Web** icon (`</>`)
2. Enter a name for the app (e.g., "Wine Traceability Platform")
3. **Do not check** the Firebase Hosting option (unless you use it)
4. Click **"Register app"**
5. **Copy the credentials** shown (you'll need them later)

### 3. Enable Authentication

1. In the sidebar, go to **"Authentication"**
2. Click **"Get started"**
3. Go to the **"Sign-in method"** tab
4. Enable **"Email/Password"**:
   - Click on "Email/Password"
   - Activate the toggle
   - Click "Save"

### 4. Create Firestore Database

1. In the sidebar, go to **"Firestore Database"**
2. Click **"Create database"**
3. Select **"Start in test mode"** (for development)
4. Select the database location (choose the closest one)
5. Click **"Enable"**
6. Wait for the database to be created

### 5. Configure Firebase Storage

1. In the sidebar, go to **"Storage"**
2. Click **"Get started"**
3. Review security rules (accept defaults for development)
4. Select the location (must match Firestore)
5. Click **"Done"**

### 6. Get Firebase Credentials

1. Go to **Project Settings** (gear icon)
2. Go to the **"General"** tab
3. Scroll to **"Your apps"**
4. Click on your web application
5. Copy the configuration values:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "tu-proyecto.firebaseapp.com",
  projectId: "tu-proyecto-id",
  storageBucket: "tu-proyecto.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123",
};
```

## Google Maps Configuration

### 1. Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. If you don't have a project, create a new one
3. Or select the existing project (same as Firebase)

### 2. Enable Google Maps JavaScript API

1. In Google Cloud Console, go to **"APIs & Services" > "Library"**
2. Search for **"Maps JavaScript API"**
3. Click on the result
4. Click **"Enable"**
5. Wait for it to be enabled

### 3. Create API Key

1. Go to **"APIs & Services" > "Credentials"**
2. Click **"Create Credentials" > "API Key"**
3. A new API Key will be generated
4. **Recommended option**: Click **"Restrict Key"** for security:

   - **Application restrictions**: Select "HTTP referrers"
   - **Websites**: Add `localhost:3000/*` and your production domain
   - **API restrictions**: Select "Maps JavaScript API"
   - Click **"Save"**

5. **Copy the API Key** (you'll need it for environment variables)

### 4. Configure Billing (if necessary)

Google Maps requires a billing account configured, even for the free tier:

1. Go to **"Billing"** in Google Cloud Console
2. Set up a billing account
3. The free tier includes $200 USD in monthly credits

## Environment Variables

### 1. Create .env.local File

In the project root, create a `.env.local` file:

```bash
touch .env.local
```

### 2. Configure Variables

Open `.env.local` and add the following variables with your Firebase and Google Maps values:

```bash
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123

# Application Configuration
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Google Maps API
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
```

**⚠️ Important**:

- Replace all values with your real credentials
- Don't share this file (it's in `.gitignore`)
- Use different projects for development and production

### 3. Verify Variables

Make sure the `.env.local` file is in the project root and all variables start with `NEXT_PUBLIC_` (required for variables accessible in the client).

## Firestore Configuration

### 1. Configure Security Rules

1. In Firebase Console, go to **"Firestore Database" > "Rules"**
2. Replace the default rules with the content from the project's `firestore.rules` file:

```bash
# Copy the content of firestore.rules to Firebase console
```

3. Click **"Publish"**

The rules should look like this:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // ... rules from firestore.rules file
  }
}
```

### 2. Create Indexes (if necessary)

If you use complex queries, Firebase may ask you to create indexes. Follow the links that appear in console errors.

### 3. Verify Collections

The following collections will be created automatically when used:

- `users`: User profiles
- `wineries`: Winery information
- `wines`: Wine collections
- `notifications`: Notifications (future)

## Firebase Storage Configuration

### 1. Configure Storage Rules

1. In Firebase Console, go to **"Storage" > "Rules"**
2. Configure basic rules for development:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Allow public read of images
    match /{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

3. Click **"Publish"**

### 2. Create Folder Structure

Folders will be created automatically when you upload files:

- `wineries/logos/`: Winery logos
- `wines/images/`: Wine images
- `wines/qr-codes/`: Generated QR codes

### 3. Configure CORS (if necessary)

If you have CORS issues, configure CORS in Firebase Storage:

```bash
gsutil cors set cors.json gs://your-project.appspot.com
```

Where `cors.json`:

```json
[
  {
    "origin": ["http://localhost:3000", "https://your-domain.com"],
    "method": ["GET", "POST", "PUT", "DELETE"],
    "maxAgeSeconds": 3600
  }
]
```

## Installation Verification

### 1. Start Development Server

```bash
npm run dev
```

### 2. Verify Functionality

1. **Homepage**: Should load without errors
2. **User Registration**:
   - Go to `/auth/signup`
   - Try to create an account
   - Verify it's created in Firebase Auth
3. **Log In**:
   - Log in with the created account
   - Verify redirection to dashboard
4. **Firebase Connection**:
   - Open browser console (F12)
   - Verify there are no Firebase errors
5. **Google Maps**:
   - Go to `/winery-form`
   - Verify the map loads correctly

### 3. Verify in Firebase Console

1. **Authentication**: Your user should appear
2. **Firestore**: Document should be created in `users`
3. **Storage**: Should be configured and ready

## Additional Configuration

### TypeScript

The project is already configured with TypeScript. Verify the configuration in `tsconfig.json`.

### ESLint

The project uses ESLint. Run:

```bash
npm run lint
```

### Environment Variables for Production

For production, configure the same variables on your hosting platform:

- **Vercel**: Settings > Environment Variables
- **Netlify**: Site settings > Environment variables
- **Others**: According to the platform

### Domain Configuration

For production, update:

1. `NEXT_PUBLIC_BASE_URL` with your production domain
2. Firestore rules for production
3. Google Maps API Key restrictions

## Common Problem Solving

### Error: "Firebase: Error (auth/configuration-not-found)"

- Verify that all environment variables are configured
- Make sure `NEXT_PUBLIC_` is in the prefix
- Restart the development server

### Error: "Google Maps API key not found"

- Verify that `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is configured
- Verify that the API Key is enabled in Google Cloud Console
- Verify the API Key restrictions

### Error: "Permission denied" in Firestore

- Verify Firestore rules
- Make sure you're authenticated
- Verify that the user has the correct permissions

### Error: "Storage permission denied"

- Verify Storage rules
- Make sure you're authenticated
- Verify that file paths are correct

## Next Steps

Once installation is complete:

1. Read the [User Guide](./USER_GUIDE.md) to learn how to use the platform
2. Read the [Developer Guide](./DEVELOPER_GUIDE.md) for development
3. Review the [Architecture Documentation](./ARCHITECTURE.md) to understand the system
4. Configure your first winery and wine

## Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Google Maps API Documentation](https://developers.google.com/maps/documentation/javascript)
- [shadcn/ui Components](https://ui.shadcn.com)

---

**Last updated**: 2024

For more information, consult the [Developer Guide](./DEVELOPER_GUIDE.md) and the [Architecture Documentation](./ARCHITECTURE.md).
