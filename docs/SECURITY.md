# Security Guide - Wine Traceability Platform

## Security and Best Practices Guide

This guide covers security aspects, best practices, and security configuration for the Wine Traceability Platform.

## Table of Contents

1. [Firebase Security](#firebase-security)
2. [Firestore Rules](#firestore-rules)
3. [Storage Rules](#storage-rules)
4. [Authentication and Authorization](#authentication-and-authorization)
5. [Data Validation](#data-validation)
6. [API Security](#api-security)
7. [Environment Variables](#environment-variables)
8. [HTTPS and SSL](#https-and-ssl)
9. [CSRF Protection](#csrf-protection)
10. [Best Practices](#best-practices)

## Firebase Security

### Authentication Configuration

**Authorized Domains**:

1. In Firebase Console, go to **Authentication > Settings**
2. In **Authorized domains**, add only your production domains
3. **Remove** development domains in production

**Authentication Providers**:

- Only enable **Email/Password** if necessary
- Don't enable unused providers
- Configure login attempt limits

### API Keys Configuration

**Firebase API Key Restrictions**:

1. In Google Cloud Console, go to **APIs & Services > Credentials**
2. Select your Firebase API Key
3. **Application restrictions**:
   - Select "HTTP referrers (websites)"
   - Add only your production domains
4. **API restrictions**:
   - Select only the necessary APIs:
     - Firebase Authentication API
     - Cloud Firestore API
     - Cloud Storage API

### Billing Configuration

- Configure billing alerts in Firebase Console
- Set usage limits
- Monitor usage regularly

## Firestore Rules

### Production Rules

The rules in `firestore.rules` should be stricter in production:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }

    function currentUserId() {
      return request.auth.uid;
    }

    function isAdmin() {
      return isAuthenticated() &&
             get(/databases/$(database)/documents/users/$(currentUserId())).data.role == 'admin';
    }

    function ownsWinery(wineryId) {
      return isAuthenticated() &&
             get(/databases/$(database)/documents/wineries/$(wineryId)).data.userId == currentUserId();
    }

    function ownsWine(wineId) {
      return isAuthenticated() &&
             (get(/databases/$(database)/documents/wines/$(wineId)).data.ownerUserId == currentUserId() ||
              ownsWinery(get(/databases/$(database)/documents/wines/$(wineId)).data.wineryId));
    }

    // Wineries collection
    match /wineries/{wineryId} {
      // Public read for winery information
      allow read: if true;

      // Create: only authenticated users, must be the owner
      allow create: if isAuthenticated() &&
                       request.resource.data.userId == currentUserId() &&
                       request.resource.data.userId is string;

      // Update: owner or admin
      allow update: if isAuthenticated() &&
                       (resource.data.userId == currentUserId() || isAdmin());

      // Delete: owner or admin
      allow delete: if isAuthenticated() &&
                       (resource.data.userId == currentUserId() || isAdmin());
    }

    // Wines collection
    match /wines/{wineId} {
      // Public read for published wines
      allow read: if true;

      // Create: authenticated users, must set ownerUserId
      allow create: if isAuthenticated() &&
                       request.resource.data.ownerUserId == currentUserId() &&
                       request.resource.data.upc is string &&
                       request.resource.data.wineCollectionName is string;

      // Update: owner or admin
      allow update: if isAuthenticated() &&
                       (resource.data.ownerUserId == currentUserId() || isAdmin());

      // Delete: owner or admin
      allow delete: if isAuthenticated() &&
                       (resource.data.ownerUserId == currentUserId() || isAdmin());
    }

    // Users collection
    match /users/{userId} {
      // Read: own profile or admin
      allow read: if isAuthenticated() &&
                     (userId == currentUserId() || isAdmin());

      // Create: only own profile
      allow create: if isAuthenticated() &&
                       userId == currentUserId() &&
                       request.resource.data.uid == currentUserId();

      // Update: own profile (with restrictions) or admin
      allow update: if isAuthenticated() &&
                       (userId == currentUserId() || isAdmin()) &&
                       // Don't allow role change unless admin
                       (request.resource.data.role == resource.data.role || isAdmin());

      // Delete: only admin
      allow delete: if isAdmin();
    }

    // Notifications collection
    match /notifications/{notificationId} {
      allow read: if isAuthenticated() &&
                     resource.data.userId == currentUserId();
      allow create: if isAuthenticated() &&
                       request.resource.data.userId == currentUserId();
      allow update: if isAuthenticated() &&
                       resource.data.userId == currentUserId();
      allow delete: if isAuthenticated() &&
                       resource.data.userId == currentUserId();
    }

    // Denegar todo lo demás
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

### Data Validation in Rules

Rules should validate:

1. **Data types**: Verify that fields are of the correct type
2. **Required fields**: Verify that mandatory fields are present
3. **Data format**: Validate formats (email, URL, etc.)
4. **Limits**: Verify size and length limits

### Testing Rules

Test rules regularly:

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Run rule tests
firebase emulators:exec --only firestore "npm test"
```

## Storage Rules

### Production Rules

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Helper function
    function isAuthenticated() {
      return request.auth != null;
    }

    function isValidImage() {
      return request.resource.contentType.matches('image/.*') &&
             request.resource.size < 5 * 1024 * 1024; // 5MB max
    }

    // Wineries logos
    match /wineries/logos/{logoId} {
      allow read: if true;
      allow write: if isAuthenticated() && isValidImage();
    }

    // Wine images
    match /wines/images/{imageId} {
      allow read: if true;
      allow write: if isAuthenticated() && isValidImage();
    }

    // QR codes (public read only, write only from API)
    match /wines/qr-codes/{qrCodeId} {
      allow read: if true;
      allow write: if false; // Only from API routes with authentication
    }

    // Deny everything else
    match /{allPaths=**} {
      allow read, write: if false;
    }
  }
}
```

### Storage Validations

- **Maximum size**: Limit file size (5MB recommended)
- **MIME types**: Only allow valid file types
- **Paths**: Validate that paths are correct

## Authentication and Authorization

### Token Validation

Always validate Firebase tokens in API routes:

```typescript
import { auth } from "@/lib/firebase/admin";

export async function verifyToken(token: string) {
  try {
    const decodedToken = await auth.verifyIdToken(token);
    return decodedToken;
  } catch (error) {
    throw new Error("Invalid token");
  }
}
```

### Role-Based Access Control

Implement role verification:

```typescript
import { getUserProfile } from "@/lib/firebase/firestore";
import { isAdmin } from "@/lib/firebase/admin";

export async function requireAdmin(token: string) {
  const decodedToken = await verifyToken(token);
  const userProfile = await getUserProfile(decodedToken.uid);

  if (!isAdmin(userProfile)) {
    throw new Error("Admin access required");
  }

  return userProfile;
}
```

### Session Management

- **Session expiration**: Firebase handles this automatically
- **Refresh tokens**: Implement token refresh when necessary
- **Logout**: Make sure to clear tokens when logging out

## Data Validation

### Client-Side Validation

Use Zod for client-side validation:

```typescript
import { z } from "zod";

const wineSchema = z.object({
  upc: z.string().min(8).max(20),
  wineCollectionName: z.string().min(1).max(200),
  alcoholLevel: z.string().regex(/^\d+(\.\d+)?%$/),
  // ... more validations
});
```

### Server-Side Validation

Validate data in API routes:

```typescript
export async function POST(request: Request) {
  const body = await request.json();

  // Validate with Zod
  const validatedData = wineSchema.parse(body);

  // Process validated data
  // ...
}
```

### Sanitization

Sanitize input data:

```typescript
import DOMPurify from "isomorphic-dompurify";

function sanitizeInput(input: string): string {
  return DOMPurify.sanitize(input, { ALLOWED_TAGS: [] });
}
```

## Seguridad de API

### Rate Limiting

Implement rate limiting in API routes:

```typescript
// Example with next-rate-limit or similar
import rateLimit from "express-rate-limit";

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
});
```

### CORS Configuration

Configure CORS appropriately:

```typescript
// En next.config.ts
const nextConfig = {
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          {
            key: "Access-Control-Allow-Origin",
            value: "https://tu-dominio.com",
          },
          { key: "Access-Control-Allow-Methods", value: "GET,POST,PUT,DELETE" },
        ],
      },
    ];
  },
};
```

### API Key Protection

Protect Google Maps API keys:

1. **Domain restrictions**: Only allow your domain
2. **API restrictions**: Only allow necessary APIs
3. **Rotation**: Rotate keys regularly

## Environment Variables

### Secrets Protection

- **Never commit** `.env.local` or `.env.production`
- **Use different projects** Firebase for development and production
- **Rotate keys** regularly
- **Use secret managers** in production (AWS Secrets Manager, etc.)

### Variable Validation

Validate that all variables are present:

```typescript
const requiredEnvVars = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  // ... más variables
];

requiredEnvVars.forEach((varName) => {
  if (!process.env[varName]) {
    throw new Error(`Missing required environment variable: ${varName}`);
  }
});
```

## HTTPS and SSL

### SSL Configuration

- **Always use HTTPS** in production
- **Configure HSTS** headers
- **Use valid certificates** (Let's Encrypt, etc.)

### Security Headers

Configure security headers in `next.config.ts`:

```typescript
const nextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
        ],
      },
    ];
  },
};
```

## CSRF Protection

### CSRF Tokens

Implement CSRF protection in forms:

```typescript
import { generateCSRFToken, validateCSRFToken } from "@/lib/utils/csrf";

// On server: generate token
const token = generateCSRFToken();

// On client: include token in form
// On server: validate token
validateCSRFToken(token);
```

### SameSite Cookies

Configure cookies with SameSite:

```typescript
// In cookie configuration
{
  sameSite: "strict",
  secure: true,
  httpOnly: true
}
```

## Best Practices

### Development

1. **Never hardcode** credentials
2. **Use environment variables** for all secrets
3. **Validate data** on client and server
4. **Implement logging** for audit
5. **Test rules** of Firestore regularly

### Production

1. **Review logs** regularly
2. **Monitor usage** of Firebase
3. **Configure alerts** for suspicious activity
4. **Rotate keys** regularly
5. **Keep dependencies** updated
6. **Implement backups** regularly

### Audit

1. **Review access** to data regularly
2. **Monitor attempts** of unauthorized access
3. **Audit changes** of roles
4. **Review security rules** quarterly

### Incident Response

In case of compromised security:

1. **Revoke tokens** affected
2. **Rotate API keys** immediately
3. **Review logs** for suspicious activity
4. **Notify users** affected
5. **Document incident**

## Security Checklist

- [ ] Firestore rules configured and tested
- [ ] Storage rules configured
- [ ] Environment variables configured correctly
- [ ] API keys with appropriate restrictions
- [ ] Data validation implemented
- [ ] Rate limiting configured
- [ ] CORS configured correctly
- [ ] HTTPS configured
- [ ] Security headers configured
- [ ] Logging and monitoring configured
- [ ] Backups configured
- [ ] Incident response plan documented

## Additional Resources

- [Firebase Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Next.js Security](https://nextjs.org/docs/app/building-your-application/configuring/security-headers)
- [Web Security Best Practices](https://developer.mozilla.org/en-US/docs/Web/Security)

---

**Last updated**: 2024

For more information, consult the [Setup Guide](./SETUP.md) and the [Architecture Documentation](./ARCHITECTURE.md).
