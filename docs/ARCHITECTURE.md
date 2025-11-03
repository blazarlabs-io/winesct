# Architecture Documentation - Wine Traceability Platform

## Overview

The Wine Traceability Platform is a comprehensive Next.js 16 application designed to help wineries register, manage, and showcase their wine collections with full traceability according to EU regulations. The platform provides end-to-end wine collection management with QR code generation, geographic data integration, and public-facing wine exploration features.

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Client (Browser)                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Public     │  │   Private    │  │    Admin     │      │
│  │   Routes     │  │   Routes     │  │   Routes     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│              Next.js 16 Application (App Router)             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         React Server Components (RSC)                │   │
│  │         React Client Components                      │   │
│  │         API Routes                                   │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        ▼                 ▼                 ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   Firebase   │  │   Firebase   │  │   Firebase   │
│    Auth      │  │   Firestore  │  │   Storage    │
└──────────────┘  └──────────────┘  └──────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│              Google Maps API                                 │
│              (Geographic Data & Map Integration)             │
└─────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Frontend

- **Framework**: Next.js 16.0.1 (App Router)
- **React**: 19.2.0
- **TypeScript**: 5.x
- **Styling**: Tailwind CSS 4.x
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts
- **Maps**: Google Maps JavaScript API
- **Animations**: Framer Motion
- **QR Codes**: qrcode library

### Backend & Services

- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth (Email/Password)
- **Storage**: Firebase Storage (images, QR codes)
- **Server Functions**: Next.js API Routes
- **Real-time Data**: Firestore real-time listeners (where applicable)

### Development Tools

- **Package Manager**: npm
- **Linting**: ESLint
- **Type Checking**: TypeScript strict mode
- **Build Tool**: Next.js built-in bundler

## Application Structure

### Directory Organization

```
winesct/
├── app/                          # Next.js App Router
│   ├── (public)/                 # Public route group
│   │   ├── auth/                 # Authentication pages
│   │   │   ├── login/            # Login page
│   │   │   └── signup/           # Signup page
│   │   ├── explorer/             # Public wine explorer
│   │   ├── wine/[id]/            # Public wine details
│   │   └── page.tsx              # Landing page
│   ├── (private)/                # Protected route group
│   │   ├── home/                 # User dashboard
│   │   ├── winery-form/          # Winery registration/edit
│   │   ├── wine-form/            # Wine registration/edit
│   │   └── analytics/            # Analytics dashboard
│   ├── (admin)/                  # Admin-only route group
│   │   ├── dashboard/            # Admin dashboard
│   │   ├── users/                # User management
│   │   ├── wineries/             # Winery management
│   │   └── wines/                # Wine management
│   ├── api/                      # API routes
│   │   └── qr-code/              # QR code generation endpoint
│   └── layout.tsx                # Root layout
├── components/                    # React components
│   ├── ui/                       # shadcn/ui components
│   ├── auth/                     # Authentication components
│   ├── wine/                     # Wine-related components
│   └── shared/                   # Shared components
├── contexts/                     # React contexts
│   └── AuthContext.tsx           # Authentication context
├── lib/                          # Libraries and utilities
│   ├── firebase/                 # Firebase configuration
│   │   ├── admin.ts              # Admin Firestore operations
│   │   ├── auth.ts               # Auth utilities
│   │   ├── config.ts             # Firebase config
│   │   ├── firestore.ts          # Firestore operations
│   │   └── storage.ts             # Storage operations
│   ├── types/                    # TypeScript type definitions
│   ├── utils/                    # Utility functions
│   └── validations/              # Zod schemas
└── hooks/                        # Custom React hooks
```

## Route Groups & Authentication

### Route Groups

Next.js route groups `(public)`, `(private)`, and `(admin)` organize routes without affecting URL structure:

- **`(public)`**: No authentication required
- **`(private)`**: Requires authenticated user (any role)
- **`(admin)`**: Requires authenticated user with `admin` role

### Authentication Flow

1. **User Registration/Login**: Firebase Auth handles authentication
2. **Profile Creation**: User profile is created/retrieved from Firestore
3. **Role Assignment**: Default role is `winery_owner`, can be upgraded to `admin`
4. **Route Protection**: Layout components check authentication and role
5. **Context Management**: `AuthContext` provides user state throughout the app

### Authorization Model

```typescript
Roles:
- winery_owner: Can manage own winery and wines
- admin: Can manage all wineries, wines, and users

Permissions:
- winery_owner:
  - Create/update own winery
  - Create/update own wines
  - View own analytics
- admin:
  - All winery_owner permissions
  - Manage all users
  - Manage all wineries
  - Manage all wines
  - View platform-wide analytics
```

## Data Models

### Core Entities

#### User Profile

```typescript
{
  uid: string;                    // Firebase Auth UID
  email: string;
  displayName: string;
  wineryId?: string;              // Reference to winery
  role: "winery_owner" | "admin";
  createdAt: string;
  lastLogin: string;
}
```

#### Winery

```typescript
{
  id: string;
  userId: string;                  // Owner's Firebase UID
  name: string;
  foundedOn: string;               // ISO date
  logo: string;                    // Firebase Storage URL
  collections: string;            // Number of collections
  vineyardsSurface: string;       // In hectares
  noOfBottlesProducedPerYear: string;
  grapeVarieties: string;          // Comma-separated
  certifications: string[];        // EU certifications
  wineryHeadquarters: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  wineryRepresentative: {
    name: string;
    email: string;
    phone: string;
  };
  createdAt: string;
  updatedAt: string;
}
```

#### Wine

```typescript
{
  id: string;                      // Firestore document ID
  upc: string;                     // Universal Product Code
  wineryName: string;
  wineryId: string;                // Reference to winery
  ownerUserId?: string;            // Owner's Firebase UID
  wineCollectionName: string;
  country: string;                 // ISO country code
  wineType: "Still" | "Sparkling" | "Fortified";
  bottleSize: string;
  wineColour: "Red" | "White" | "Rosé";
  alcoholLevel: string;            // ABV percentage
  controlledDesignationOfOrigin: string; // EU PDO/PGI
  wineImageUrl: string;            // Firebase Storage URL
  qrCodeUrl: string;               // Firebase Storage URL
  grapes: Array<{
    variety: string;
    percentage: number;
    origin?: string;
  }>;
  blendIngredients: {
    grapes: Grape[];
    additionalNotes?: string;
  };
  residualSugar: string;           // Grams per liter
  isPublished: boolean;            // Public visibility
  createdAt: string;
  updatedAt: string;
}
```

## Firebase Configuration

### Firestore Collections

- **`users`**: User profiles
- **`wineries`**: Winery information
- **`wines`**: Wine collections
- **`notifications`**: User notifications (future feature)

### Firestore Security Rules

Rules enforce data access control:

- **Wineries**: Read by all, write by owner or admin
- **Wines**: Read by all, write by owner or admin
- **Users**: Read by self or admin, write by self or admin
- **Notifications**: Read/write by owner only

See `firestore.rules` for complete rule definitions.

### Storage Buckets

- **`wineries/logos/`**: Winery logo images
- **`wines/images/`**: Wine product images
- **`wines/qr-codes/`**: Generated QR code images

## Component Architecture

### Server vs Client Components

- **Server Components (Default)**: Used for data fetching, static content
- **Client Components**: Used for interactivity, hooks, browser APIs

### Component Patterns

1. **Form Components**: Use React Hook Form with Zod validation
2. **Data Fetching**: Server Components fetch data, Client Components handle state
3. **Shared Components**: Reusable UI components in `components/ui/`
4. **Feature Components**: Feature-specific components in `components/wine/`, `components/auth/`, etc.

## API Routes

### QR Code Generation

**Endpoint**: `POST /api/qr-code`

Generates QR codes for wines and uploads them to Firebase Storage.

**Request**:

```json
{
  "wineId": "string",
  "wineUrl": "string"
}
```

**Response**:

```json
{
  "qrCodeUrl": "https://storage.googleapis.com/...",
  "success": true
}
```

## State Management

### Context API

- **`AuthContext`**: Manages authentication state and user profile

### Local State

- React `useState` for component-level state
- React Hook Form for form state management

### Server State

- Direct Firestore queries in Server Components
- Real-time listeners where needed (Client Components)

## Performance Optimizations

1. **Code Splitting**: Dynamic imports for heavy components (charts, maps)
2. **Image Optimization**: Next.js Image component with WebP
3. **Lazy Loading**: Charts and maps load on demand
4. **Server Components**: Minimize client-side JavaScript
5. **Caching**: Next.js caching strategies for static content

## Security Considerations

1. **Authentication**: Firebase Auth for user authentication
2. **Authorization**: Firestore security rules enforce data access
3. **Input Validation**: Zod schemas validate all form inputs
4. **API Security**: API routes validate Firebase tokens
5. **Environment Variables**: Sensitive data in environment variables

## Internationalization

- Currently supports Spanish (UI text)
- Structure in place for future i18n expansion
- `lib/i18n/` directory for translation files

## Future Enhancements

- Multi-language support (i18n)
- Webhook notifications
- Advanced analytics
- Batch operations
- Export functionality (CSV, PDF)
- Mobile app support
- API rate limiting
- Caching layer (Redis)

## Deployment Architecture

The application is designed to deploy on:

- **Vercel** (Recommended): Optimized for Next.js
- **Netlify**: Next.js compatible
- **AWS Amplify**: Full-stack deployment
- **Self-hosted**: Any Node.js hosting platform

See `DEPLOYMENT.md` for detailed deployment instructions.
