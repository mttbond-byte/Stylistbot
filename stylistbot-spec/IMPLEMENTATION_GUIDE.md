# StylistBot Implementation Guide

## Decision Tree 1: Frontend Framework Selection

### Factors to Consider
- SEO requirements (landing page needs SEO)
- API route needs (built-in vs separate backend)
- Image optimization (critical for photo-heavy app)
- Development speed and ecosystem

### Recommendation: Next.js 14 (App Router)

**Reasoning:**
1. Built-in SSR/SSG for SEO-critical landing page
2. API routes eliminate need for separate backend
3. Built-in image optimization for wardrobe photos
4. Vercel deployment is seamless
5. Large ecosystem and community support
6. App Router with React Server Components for performance

**Alternative: React + Vite + Express**
- Choose if: you need clear frontend/backend separation
- Trade-off: more setup, but cleaner architecture boundaries

**Alternative: Remix**
- Choose if: you want progressive enhancement
- Trade-off: smaller ecosystem, less image optimization built-in

---

## Decision Tree 2: State Management

### Recommended Approach (by state type)

| State Type | Solution | Why |
|-----------|----------|-----|
| Server state | TanStack Query (React Query) | Caching, deduplication, background refresh |
| Form state | React Hook Form + Zod | Performance, validation, minimal re-renders |
| UI state (simple) | React Context | Built-in, no dependency |
| UI state (complex) | Zustand | Lightweight, simple API, devtools |
| Component state | useState/useReducer | Standard React patterns |

### What NOT to Use
- **Redux** - Overkill for this application size
- **MobX** - Unnecessary complexity
- **Recoil/Jotai** - Only if atomic state management needed

---

## Decision Tree 3: Database & Caching

### Primary Database: Notion API

**Implementation Pattern:**
```typescript
// Notion service abstraction
class NotionService {
  private client: Client;

  async createUser(data: UserProfile): Promise<string> {
    const page = await this.client.pages.create({
      parent: { database_id: USERS_DB_ID },
      properties: this.mapUserToNotionProperties(data)
    });
    return page.id;
  }

  async getUser(userId: string): Promise<UserProfile> {
    const page = await this.client.pages.retrieve({ page_id: userId });
    return this.mapNotionToUser(page);
  }

  // ... similar for wardrobe, outfits, profiles
}
```

**Notion API Limitations to Handle:**
- Rate limit: 3 requests/second → implement request queue
- No joins → denormalize where needed
- No real-time → poll or webhook for updates
- Page size limit → paginate large wardrobes

### Caching Strategy

**MVP (Start Here):**
```
Client → Next.js API Route → In-Memory Cache → Notion API
                           ↓
                    Next.js Cache (ISR)
```

**Scale (When Needed):**
```
Client → Next.js API Route → Redis Cache → Notion API
                           ↓
                    Edge Cache (CDN)
```

### Image Storage: Cloudinary (Recommended)

**Why Cloudinary:**
- Free tier: 25K transformations/month
- Automatic optimization and responsive images
- Face detection for photo analysis prep
- CDN delivery built-in

**Alternative: Vercel Blob**
- Simpler setup if already on Vercel
- Less image transformation capability

**Alternative: AWS S3 + CloudFront**
- More control but more setup
- Better for high-volume scenarios

---

## Decision Tree 4: API Architecture

### Recommendation: Next.js API Routes (REST)

**Structure:**
```
app/
├── api/
│   ├── users/
│   │   ├── route.ts              # POST (create user)
│   │   └── [id]/
│   │       ├── route.ts          # GET, PUT (user profile)
│   │       ├── photo-analysis/
│   │       │   └── route.ts      # POST (analyze photo)
│   │       ├── wardrobe/
│   │       │   ├── route.ts      # GET, POST (list/add items)
│   │       │   └── [itemId]/
│   │       │       └── route.ts  # PUT, DELETE (update/remove item)
│   │       ├── outfit/
│   │       │   ├── today/
│   │       │   │   └── route.ts  # GET (today's outfit)
│   │       │   └── [outfitId]/
│   │       │       └── feedback/
│   │       │           └── route.ts  # POST (submit feedback)
│   │       └── style-profile/
│   │           ├── route.ts      # GET (get profile)
│   │           └── generate/
│   │               └── route.ts  # POST (generate profile)
│   └── webhooks/
│       └── zapier/
│           └── route.ts          # POST (trigger automation)
```

### API Response Format

```typescript
// Success
{
  "success": true,
  "data": { ... },
  "meta": {
    "timestamp": "2024-01-15T10:30:00Z",
    "requestId": "req_abc123"
  }
}

// Error
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Email is required",
    "details": { ... }
  },
  "meta": {
    "timestamp": "2024-01-15T10:30:00Z",
    "requestId": "req_abc123"
  }
}
```

### Input Validation

```typescript
import { z } from 'zod';

const CreateUserSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  gender: z.enum(['male', 'female', 'non-binary', 'prefer-not-to-say']),
  ageRange: z.enum(['18-24', '25-34', '35-44', '45-54', '55+']),
  location: z.string().min(1),
});
```

---

## Decision Tree 5: Authentication

### Recommendation: NextAuth.js with Magic Links

**Why Magic Links:**
- No password to remember (styling app, not a bank)
- Better UX for target demographic
- Lower friction = higher conversion
- Email is already required for notifications

**Setup:**
```typescript
// auth.ts (NextAuth v5)
import NextAuth from 'next-auth';
import Email from 'next-auth/providers/email';

export const { auth, handlers, signIn, signOut } = NextAuth({
  providers: [
    Email({
      server: process.env.EMAIL_SERVER,
      from: process.env.EMAIL_FROM,
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      // Link session to Notion user profile
      session.user.notionId = token.notionId;
      return session;
    },
  },
});
```

**Alternative: Clerk**
- Pre-built UI components
- Social login support
- Higher cost at scale

**Alternative: Custom JWT**
- Full control
- More implementation work
- Consider only if specific needs arise

---

## Quality Checklist

### Code Quality
- [ ] TypeScript strict mode enabled (`"strict": true`)
- [ ] No `any` types (use `unknown` + type guards)
- [ ] ESLint configured with recommended rules
- [ ] Prettier configured for consistent formatting
- [ ] Import sorting (eslint-plugin-import)
- [ ] No unused variables or imports
- [ ] Consistent naming conventions (camelCase for functions, PascalCase for components)

### Performance
- [ ] Images optimized (Next.js Image component or equivalent)
- [ ] Lazy loading for below-fold content
- [ ] API responses cached appropriately
- [ ] Bundle size monitored (< 200KB initial JS)
- [ ] Lighthouse score > 85 on all pages
- [ ] No unnecessary re-renders (React DevTools Profiler)
- [ ] Database queries optimized (batch where possible)

### Security
- [ ] Environment variables for all secrets
- [ ] Input validation on all API endpoints (Zod)
- [ ] Rate limiting on API routes
- [ ] CORS configured correctly
- [ ] Content Security Policy headers
- [ ] File upload validation (type, size limits)
- [ ] No sensitive data in client-side code
- [ ] XSS prevention (React handles most, but verify)
- [ ] CSRF protection (NextAuth handles this)

### Accessibility
- [ ] Semantic HTML throughout
- [ ] ARIA labels on interactive elements
- [ ] Keyboard navigation works for all flows
- [ ] Color contrast ratio ≥ 4.5:1
- [ ] Focus indicators visible
- [ ] Screen reader tested
- [ ] Alt text on all images
- [ ] Form labels and error messages accessible

### Testing
- [ ] Unit tests for utility functions
- [ ] Integration tests for API routes
- [ ] Component tests for critical UI flows
- [ ] E2E tests for onboarding flow
- [ ] API mock setup for external services (OpenAI, Notion)
- [ ] Coverage > 70%
- [ ] CI/CD pipeline runs tests on every PR

### Mobile
- [ ] Responsive design (mobile-first)
- [ ] Touch targets ≥ 44x44px
- [ ] No horizontal scrolling
- [ ] Photo upload works on mobile
- [ ] Tested on iOS Safari and Android Chrome
- [ ] Viewport meta tag configured

---

## Project Structure Recommendation

```
stylistbot/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Landing page
│   ├── globals.css               # Global styles
│   ├── (auth)/                   # Auth group
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   ├── onboarding/               # Onboarding flow
│   │   ├── layout.tsx
│   │   ├── page.tsx              # Step 1
│   │   ├── lifestyle/page.tsx    # Step 2
│   │   ├── preferences/page.tsx  # Step 3
│   │   ├── photo/page.tsx        # Step 4
│   │   └── wardrobe/page.tsx     # Step 5
│   ├── dashboard/                # Main app
│   │   ├── layout.tsx
│   │   ├── page.tsx              # Today's outfit
│   │   ├── wardrobe/page.tsx     # Wardrobe management
│   │   ├── profile/page.tsx      # Style profile
│   │   └── history/page.tsx      # Outfit history
│   └── api/                      # API routes (see above)
├── components/                   # Shared components
│   ├── ui/                       # Base UI components
│   ├── forms/                    # Form components
│   ├── layout/                   # Layout components
│   └── features/                 # Feature-specific components
├── lib/                          # Utilities and services
│   ├── notion.ts                 # Notion API client
│   ├── openai.ts                 # OpenAI API client
│   ├── weather.ts                # Weather API client
│   ├── zapier.ts                 # Zapier webhook client
│   ├── validations.ts            # Zod schemas
│   └── utils.ts                  # General utilities
├── types/                        # TypeScript type definitions
│   ├── user.ts
│   ├── wardrobe.ts
│   ├── outfit.ts
│   └── api.ts
├── hooks/                        # Custom React hooks
├── public/                       # Static assets
├── tests/                        # Test files
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── .env.example                  # Environment variable template
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── vitest.config.ts
└── package.json
```

---

## Git Workflow

### Branch Strategy
```
main (production)
├── develop (staging)
│   ├── feature/onboarding-flow
│   ├── feature/photo-analysis
│   ├── feature/wardrobe-management
│   └── fix/notion-rate-limit
```

### Commit Message Format
```
type(scope): description

feat(onboarding): add photo upload step
fix(api): handle Notion rate limiting
refactor(wardrobe): extract item categorization
test(outfit): add daily generation tests
docs(readme): update setup instructions
```

---

## Deployment Configuration

### Vercel (Recommended)
```json
// vercel.json
{
  "buildCommand": "next build",
  "outputDirectory": ".next",
  "framework": "nextjs",
  "regions": ["sfo1"],
  "env": {
    "OPENAI_API_KEY": "@openai-api-key",
    "NOTION_TOKEN": "@notion-token",
    "WEATHER_API_KEY": "@weather-api-key"
  }
}
```

### Docker (Alternative)
```dockerfile
FROM node:20-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package*.json ./
RUN npm ci

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]
```

### Environment Variables

```bash
# .env.example

# OpenAI
OPENAI_API_KEY=sk-...

# Notion
NOTION_TOKEN=secret_...
NOTION_USERS_DB_ID=...
NOTION_WARDROBE_DB_ID=...
NOTION_OUTFITS_DB_ID=...
NOTION_PROFILES_DB_ID=...

# Weather (OpenWeatherMap recommended - free tier available)
WEATHER_API_KEY=...

# Auth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=... # generate with: openssl rand -base64 32

# Email (for magic links)
EMAIL_SERVER=smtp://...
EMAIL_FROM=noreply@stylistbot.com

# Zapier
ZAPIER_WEBHOOK_BASE_URL=https://hooks.zapier.com/hooks/catch/...

# Image Storage (Cloudinary)
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Error Handling Pattern

```typescript
// lib/errors.ts
export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, 'VALIDATION_ERROR', 400, details);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(`${resource} not found`, 'NOT_FOUND', 404);
  }
}

export class ExternalServiceError extends AppError {
  constructor(service: string, originalError?: Error) {
    super(
      `${service} service error`,
      'EXTERNAL_SERVICE_ERROR',
      502,
      { service, originalMessage: originalError?.message }
    );
  }
}
```

### API Route Error Handling

```typescript
// lib/api-handler.ts
import { NextResponse } from 'next/server';
import { AppError } from './errors';

export function apiHandler(handler: Function) {
  return async (req: Request, context: any) => {
    try {
      return await handler(req, context);
    } catch (error) {
      if (error instanceof AppError) {
        return NextResponse.json(
          { success: false, error: { code: error.code, message: error.message, details: error.details } },
          { status: error.statusCode }
        );
      }
      console.error('Unhandled error:', error);
      return NextResponse.json(
        { success: false, error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } },
        { status: 500 }
      );
    }
  };
}
```

---

## Pro Tips

1. **Start with the happy path** - Get onboarding working end-to-end first, then add error handling
2. **Mock external services early** - Create mock OpenAI/Notion responses for development
3. **Mobile-first CSS** - Start with mobile layout, expand for desktop
4. **Type everything** - Define types before implementing features
5. **Test the integration points** - API routes and external service calls are where bugs live
6. **Ship to staging early** - Deploy to preview/staging after Phase 1, not after all phases
7. **Cache photo analysis results permanently** - Body type doesn't change
8. **Use streaming for AI responses** - Better UX for longer analyses
9. **Implement request queuing for Notion** - Respect 3 req/sec limit
10. **Log everything in development** - Use structured logging for debugging
