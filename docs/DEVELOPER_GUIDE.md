# Developer Guide - Wine Traceability Platform

## Getting Started

This guide will help you set up the development environment and understand the codebase structure.

> 📚 **Related Documentation**: See [Documentation Index](./README.md) for all available guides. For detailed setup instructions, see [Setup Guide](./SETUP.md). For architecture details, see [Architecture Documentation](./ARCHITECTURE.md).

## Prerequisites

- Node.js >= 20.9.0
- npm or yarn
- Firebase account
- Google Maps API key

## Installation

1. Clone the repository:

```bash
git clone https://github.com/your-org/winesct.git
cd winesct
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your Firebase and Google Maps credentials.

4. Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
winesct/
├── app/                    # Next.js App Router pages
│   ├── (public)/          # Public routes
│   ├── (private)/         # Protected routes
│   ├── (admin)/           # Admin-only routes
│   └── api/               # API routes
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── auth/             # Authentication components
│   ├── wine/             # Wine-related components
│   └── shared/           # Shared components
├── contexts/             # React contexts
├── lib/                  # Utilities and libraries
│   ├── firebase/         # Firebase configuration
│   ├── i18n/             # Internationalization
│   ├── types/            # TypeScript types
│   ├── utils/            # Utility functions
│   └── validations/      # Zod schemas
├── hooks/                # Custom React hooks
└── public/               # Static assets
```

## Key Technologies

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **UI**: React 19, Tailwind CSS, shadcn/ui
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **Storage**: Firebase Storage
- **Maps**: Google Maps API
- **Charts**: Recharts
- **Forms**: React Hook Form + Zod

## Development Workflow

### Adding a New Feature

1. Create a feature branch:

```bash
git checkout -b feature/your-feature-name
```

2. Implement your changes following the code style guidelines.

3. Write tests (if applicable):

```bash
npm run test
```

4. Run linting:

```bash
npm run lint
```

5. Check TypeScript:

```bash
npm run type-check
```

6. Commit your changes:

```bash
git commit -m "feat: add your feature"
```

### Code Style

- Use TypeScript strict mode
- Follow the existing component structure
- Use functional components with hooks
- Prefer Server Components when possible
- Use Tailwind CSS for styling
- All UI text must support i18n (use `t()` function)

### Component Guidelines

1. **Server Components by Default**: Only use `"use client"` when necessary.

2. **Component Structure**:

```typescript
// Props interface
interface ComponentProps {
  // ...
}

// Component
export function Component({ prop }: ComponentProps) {
  // Hooks
  // State
  // Effects
  // Handlers
  // Render
  return (...)
}
```

3. **Error Handling**: Always use try-catch blocks for async operations.

4. **Loading States**: Show loading indicators for async operations.

## Firebase Setup

### Firestore Collections

- `wineries`: Winery information
- `wines`: Wine collections
- `users`: User profiles
- `notifications`: User notifications (future)

### Storage Buckets

- `wineries/logos/`: Winery logos
- `wines/images/`: Wine images
- `wines/qr-codes/`: QR codes

## Testing

### Running Tests

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Coverage
npm run test:coverage
```

### Writing Tests

```typescript
import { render, screen } from "@testing-library/react";
import { Component } from "./Component";

describe("Component", () => {
  it("renders correctly", () => {
    render(<Component />);
    expect(screen.getByText("Expected Text")).toBeInTheDocument();
  });
});
```

## Internationalization

All user-facing text should use the translation system:

```typescript
import { useLocale } from "@/contexts/LocaleContext";

function Component() {
  const { t } = useLocale();

  return <h1>{t("dashboard.title")}</h1>;
}
```

Add translations to `lib/i18n/translations.ts`.

## Performance Optimization

1. **Code Splitting**: Use dynamic imports for heavy components.
2. **Image Optimization**: Use Next.js `Image` component.
3. **Lazy Loading**: Load charts and maps on demand.
4. **Caching**: Leverage Next.js caching strategies.

## Deployment

### Production Build

```bash
npm run build
```

### Environment Variables

Set the following in your production environment:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`
- `NEXT_PUBLIC_BASE_URL`

## Troubleshooting

### Common Issues

1. **Firebase Authentication Errors**

   - Verify environment variables
   - Check Firebase console for API keys

2. **Google Maps Not Loading**

   - Verify API key
   - Check API restrictions in Google Cloud Console

3. **Build Errors**
   - Clear `.next` folder: `rm -rf .next`
   - Reinstall dependencies: `rm -rf node_modules && npm install`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com)

## Related Documentation

- [Architecture Documentation](./ARCHITECTURE.md) - System architecture overview
- [API Documentation](./API.md) - REST API endpoints
- [Setup Guide](./SETUP.md) - Detailed setup instructions
- [Deployment Guide](./DEPLOYMENT.md) - Production deployment
- [Security Guide](./SECURITY.md) - Security best practices
- [Troubleshooting Guide](./TROUBLESHOOTING.md) - Common issues and solutions

## License

See LICENSE file for details.
