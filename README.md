# Wine Traceability Platform

Complete wine traceability platform for wineries, complying with EU regulations. Allows wineries to register, manage, and publicly showcase their wine collections with complete traceability, QR codes, and geographic data.

## 🚀 Features

- ✅ Firebase authentication (email/password)
- ✅ Winery information management
- ✅ Multi-step form for wine registration
- ✅ Automatic QR code generation
- ✅ Google Maps integration for locations
- ✅ Public wine explorer with filters
- ✅ Public wine detail pages
- ✅ Image upload to Firebase Storage
- ✅ Form validation with Zod
- ✅ Modern dark interface with shadcn/ui

## 📋 Prerequisites

- Node.js 20.9.0 or higher (recommended)
- Firebase account (for Auth, Firestore, Storage)
- Google Maps API Key
- npm, yarn, pnpm, or bun

## 🛠️ Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the project root (use `.env.example` as reference):

```bash
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Application Configuration
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Google Maps API
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

### 3. Configure Firebase

1. Create a project in [Firebase Console](https://console.firebase.google.com)
2. Enable Authentication (Email/Password)
3. Create a Firestore database in "Production" mode
4. **Configure Firestore security rules:**
   - Go to Firestore Database → Rules
   - Copy the content from the `firestore.rules` file in this project
   - Paste the rules in Firebase console and publish
5. Configure Firebase Storage
6. Copy credentials to `.env.local`

### 4. Configure Google Maps

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a project or select an existing one
3. Enable Google Maps JavaScript API
4. Create an API Key and add it to `.env.local`

### 5. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
winesct/
├── app/
│   ├── (public)/          # Public routes
│   │   ├── auth/          # Login/Signup
│   │   ├── explorer/      # Wine explorer
│   │   └── wine/[id]/     # Wine details
│   ├── (private)/         # Protected routes
│   │   ├── home/          # Dashboard
│   │   ├── winery-form/   # Winery form
│   │   └── wine-form/     # Wine form
│   ├── api/               # API routes
│   └── layout.tsx         # Main layout
├── components/
│   ├── auth/              # Authentication components
│   ├── wine/              # Wine components
│   ├── shared/            # Shared components
│   └── ui/                # UI components (shadcn/ui)
├── lib/
│   ├── firebase/          # Firebase configuration
│   ├── types/             # TypeScript types
│   ├── validations/       # Zod schemas
│   └── utils/             # Utilities
└── contexts/              # React Contexts
```

## 🎯 Usage Flow

1. **Register/Login**: Users register or log in
2. **Configure Winery**: Complete winery information (location with map)
3. **Register Wines**: Create wines using the step-by-step form
4. **QR Codes**: QR codes are automatically generated for each wine
5. **Public Explorer**: Published wines appear in the public explorer

## 🔧 Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run linter
```

## 🧪 Testing

The project includes form validation with Zod and error handling. For complete testing, it's recommended:

- Unit tests with Jest
- Integration tests with React Testing Library
- E2E tests with Playwright or Cypress

## 🚀 Deployment

### Vercel (Recommended)

1. Connect your repository to Vercel
2. Add environment variables in settings
3. Deploy automatically

### Other Providers

The project is compatible with any platform that supports Next.js:

- Netlify
- AWS Amplify
- Digital Ocean App Platform
- Railway

## 📝 License

This project is private and proprietary.

## 🤝 Contributing

This is a private project. For suggestions or improvements, contact the development team.

---

**Built with Next.js 16, React 19, TypeScript, Firebase, and Tailwind CSS**
