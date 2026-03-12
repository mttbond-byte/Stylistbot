# StylistBot - Architecture Decision Records

## ADR-001: Framework Selection

**Date:** 2026-03-12
**Status:** Decided

**Decision:** Next.js 14 (App Router) with TypeScript

**Reasoning:**
1. Built-in SSR/SSG for SEO on landing and public pages
2. API routes eliminate need for separate backend server
3. Image optimization critical for wardrobe photos
4. Server Components reduce client bundle size
5. Middleware for auth and rate limiting
6. Excellent Vercel deployment story

**Alternatives Considered:**
- React + Vite + Express: More flexibility but more infrastructure
- Remix: Less mature ecosystem for image handling

---

## ADR-002: State Management

**Date:** 2026-03-12
**Status:** Decided

**Decision:** Layered approach:
- Server state: TanStack React Query v5
- Form state: React Hook Form + Zod validation
- UI state: Zustand (lightweight, no boilerplate)
- Component state: useState/useReducer

**Reasoning:** Each layer handles what it's best at. React Query handles caching/revalidation for API data. Zustand is minimal for global UI state (theme, sidebar, modals).

---

## ADR-003: Database & Caching

**Date:** 2026-03-12
**Status:** Decided

**Decision:** Notion API as primary database with in-memory caching (node-cache) and Next.js built-in cache

**Reasoning:** Per spec, Notion is required. We add caching to reduce API calls and stay within rate limits. Image storage via Cloudinary for wardrobe photos.

---

## ADR-004: Authentication

**Date:** 2026-03-12
**Status:** Decided

**Decision:** NextAuth.js v5 with email magic links (passwordless)

**Reasoning:** Low friction onboarding aligns with user stories (Sarah wants speed, Marcus is intimidated by complexity). Magic links are secure and simple.

---

## ADR-005: Styling

**Date:** 2026-03-12
**Status:** Decided

**Decision:** Tailwind CSS + shadcn/ui components

**Reasoning:** Rapid development, consistent design system, excellent responsive support. shadcn/ui provides accessible, customizable components without heavy dependencies.

---

## ADR-006: Testing Strategy

**Date:** 2026-03-12
**Status:** Decided

**Decision:** Vitest for unit/integration, Playwright for E2E

**Reasoning:** Vitest is fast, compatible with Next.js, and has excellent DX. Playwright handles cross-browser E2E testing for critical user flows.

---

## ADR-007: Project Structure

**Date:** 2026-03-12
**Status:** Decided

**Decision:** Monorepo (single Next.js app) with feature-based organization

```
src/
├── app/           # Next.js App Router pages & API routes
├── components/    # Shared UI components
├── features/      # Feature modules (onboarding, profile, outfits)
├── lib/           # Core utilities (notion, openai, weather, auth)
├── hooks/         # Custom React hooks
├── types/         # TypeScript type definitions
└── styles/        # Global styles
```

**Reasoning:** Single app keeps complexity low for MVP. Feature-based organization scales well and keeps related code together.
