# AGENTS.md - AI Agent Guidelines for winesct

This document provides guidelines for AI agents working on the winesct project. It serves as a reference for understanding the project structure, conventions, and best practices.

## Project Overview

**winesct** is a Next.js 16 application built with TypeScript, React 19, and Tailwind CSS 4. This document outlines the conventions and practices that should be followed when contributing to or modifying this codebase.

## Technology Stack

- **Framework**: Next.js 16.0.1 (App Router)
- **Runtime**: React 19.2.0
- **Language**: TypeScript 5.x
- **Styling**: Tailwind CSS 4.x
- **Linting**: ESLint with Next.js config

## Project Structure

```
winesct/
├── app/                    # Next.js App Router directory
│   ├── components/         # Reusable React components
│   ├── lib/                # Shared utilities and helpers
│   ├── layout.tsx          # Root layout component
│   ├── page.tsx            # Home page
│   └── globals.css         # Global styles
├── public/                 # Static assets
├── .cursorrules            # Cursor AI assistant rules
└── AGENTS.md               # This file
```

## Development Guidelines

### Component Creation

1. **Default to Server Components**: Start with Server Components and only convert to Client Components when necessary (hooks, interactivity, browser APIs).
2. **File Naming**: Use PascalCase for component files (e.g., `UserProfile.tsx`).
3. **Directory Naming**: Use lowercase with dashes (e.g., `components/user-profile/`).
4. **Colocation**: Keep related files together when they're feature-specific.

### Code Style

- **TypeScript**: Use strict typing. Avoid `any`; use `unknown` when necessary.
- **Functions**: Prefer arrow functions for component definitions and callbacks.
- **Imports**: Use absolute imports when beneficial, maintain consistency.
- **Naming**: Use descriptive names with auxiliary verbs for booleans (`isLoading`, `hasError`, `canEdit`).

### Styling Guidelines

- **Tailwind CSS**: Use utility classes with a mobile-first approach.
- **Responsive Design**: Always consider mobile, tablet, and desktop breakpoints.
- **Dark Mode**: Ensure components support both light and dark themes.
- **Custom Classes**: Define reusable patterns in `globals.css` when needed.

### Internationalization

⚠️ **IMPORTANT**: All user-facing content must be in Spanish.

- UI labels, buttons, and messages: Spanish
- Error messages and validation text: Spanish
- Code variables and functions: English (standard practice)
- Comments: English or Spanish (consistency preferred)

### Data Fetching

- **Server Components**: Use async/await for server-side data fetching.
- **Client Components**: Use React Query (TanStack Query) or fetch with proper error handling.
- **API Routes**: Place in `app/api/` directory using route handlers.

### State Management

- **Local State**: Use `useState` for component-local state.
- **Global State**: Consider Zustand or Context API for shared state.
- **Server State**: Use React Query for server-state management.
- **Form State**: Consider React Hook Form for complex forms.

### Error Handling

- **Client Components**: Implement try-catch blocks and error boundaries.
- **Server Components**: Handle errors gracefully with proper error pages.
- **API Routes**: Return appropriate HTTP status codes and error messages (in Spanish).
- **Validation**: Validate on both client and server using Zod schemas.

### Performance Optimization

1. **Code Splitting**: Use dynamic imports for heavy components.
2. **Images**: Always use Next.js `Image` component with proper sizing.
3. **Fonts**: Use `next/font` for font optimization (already configured).
4. **Caching**: Leverage Next.js caching strategies appropriately.

### Security Best Practices

- Validate and sanitize all user input.
- Use environment variables for sensitive data (never commit secrets).
- Implement proper authentication and authorization when needed.
- Use HTTPS in production.
- Protect against common vulnerabilities (XSS, CSRF, etc.).

## Common Patterns

### Creating a New Page

```typescript
// app/nueva-pagina/page.tsx
export default function NuevaPagina() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold">Nueva Página</h1>
    </div>
  );
}
```

### Creating a Client Component

```typescript
// app/components/ClientButton.tsx
"use client";

import { useState } from "react";

export function ClientButton() {
  const [count, setCount] = useState(0);

  return <button onClick={() => setCount(count + 1)}>Clics: {count}</button>;
}
```

### Server Component with Data Fetching

```typescript
// app/components/ServerData.tsx
async function fetchData() {
  const res = await fetch("https://api.example.com/data");
  if (!res.ok) throw new Error("Error al cargar datos");
  return res.json();
}

export default async function ServerData() {
  const data = await fetchData();

  return (
    <div>
      <p>{data.message}</p>
    </div>
  );
}
```

## Testing Strategy

- **Unit Tests**: Test utilities and helper functions.
- **Component Tests**: Test component behavior with React Testing Library.
- **Integration Tests**: Test feature flows end-to-end.
- **E2E Tests**: Consider Playwright or Cypress for critical user journeys.

## Git Workflow

- Write clear, descriptive commit messages.
- Follow conventional commits format when possible:
  - `feat:` for new features
  - `fix:` for bug fixes
  - `refactor:` for code refactoring
  - `docs:` for documentation
  - `style:` for formatting
  - `chore:` for maintenance tasks

## Environment Variables

- Create `.env.local` for local development (not committed).
- Document required environment variables in `.env.example`.
- Never commit sensitive data.

## Getting Started

1. Install dependencies: `npm install`
2. Run development server: `npm run dev`
3. Build for production: `npm run build`
4. Start production server: `npm start`
5. Run linter: `npm run lint`

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)

## Questions or Issues

When encountering unclear requirements or technical decisions:

1. Refer to existing code patterns in the codebase.
2. Check Next.js and React documentation.
3. Consider the project's architecture and constraints.
4. Prioritize maintainability and performance.

---

**Last Updated**: 2024
**Maintained By**: Development Team
