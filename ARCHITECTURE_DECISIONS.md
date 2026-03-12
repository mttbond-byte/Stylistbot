# Architecture Decision Records

## ADR-001: Frontend Framework - Next.js 14 (App Router)

**Date:** 2026-03-12
**Status:** Decided

**Context:** StylistBot needs SEO for landing page, API routes for backend, image optimization for wardrobe photos, and fast deployment.

**Decision:** Next.js 14 with App Router

**Reasoning:**
1. Built-in SSR/SSG for SEO-critical landing page
2. API routes eliminate separate backend service
3. Built-in Image component for wardrobe photo optimization
4. React Server Components reduce client bundle size
5. Vercel deployment is zero-config
6. Largest ecosystem for React meta-frameworks

**Consequences:**
- (+) Single codebase for frontend + backend
- (+) Excellent developer experience
- (-) Vercel-optimized but deployable elsewhere via Docker

---

## ADR-002: State Management - TanStack Query + Zustand + React Hook Form

**Date:** 2026-03-12
**Status:** Decided

**Decision:**
- Server state: TanStack Query v5 (caching, deduplication, background refresh)
- Form state: React Hook Form + Zod (validation, performance)
- Client UI state: Zustand (lightweight, simple API)
- Component state: useState/useReducer

**Reasoning:** Each state type gets the best tool for the job. No single monolithic store (Redux would be overkill).

---

## ADR-003: Styling - Tailwind CSS + shadcn/ui

**Date:** 2026-03-12
**Status:** Decided

**Decision:** Tailwind CSS for utility-first styling, shadcn/ui for accessible component primitives.

**Reasoning:**
1. Tailwind: rapid development, small bundle, consistent design tokens
2. shadcn/ui: accessible, customizable, copy-paste components (not a dependency)
3. Together they provide a professional design system out of the box
4. Both are the most popular choices in the Next.js ecosystem

---

## ADR-004: Authentication - NextAuth.js v5 with Magic Links

**Date:** 2026-03-12
**Status:** Decided

**Decision:** NextAuth.js v5 (Auth.js) with email magic link provider.

**Reasoning:**
1. Passwordless = lower friction for fashion/lifestyle app
2. Email already required for notifications
3. NextAuth integrates seamlessly with Next.js middleware
4. Can add social providers (Google, Apple) later without migration

---

## ADR-005: Image Storage - Cloudinary

**Date:** 2026-03-12
**Status:** Decided

**Decision:** Cloudinary for user photo and wardrobe image storage.

**Reasoning:**
1. Free tier: 25K transformations/month (sufficient for MVP)
2. Automatic image optimization and responsive delivery
3. Built-in CDN
4. Face/body detection preprocessing
5. Easy integration with Next.js

---

## ADR-006: Testing - Vitest + Testing Library + Playwright

**Date:** 2026-03-12
**Status:** Decided

**Decision:**
- Unit/Integration: Vitest + React Testing Library
- E2E: Playwright
- API testing: Vitest with supertest-like approach

**Reasoning:** Vitest is fast, Vite-compatible, and has excellent TypeScript support. Playwright is the most reliable E2E framework.

---

## ADR-007: API Architecture - REST via Next.js Route Handlers

**Date:** 2026-03-12
**Status:** Decided

**Decision:** RESTful API using Next.js App Router route handlers with Zod validation.

**Reasoning:**
1. Simple, well-understood pattern
2. No additional dependencies (tRPC/GraphQL not needed at this scale)
3. Easy to test and document
4. Zod provides runtime type safety at API boundaries

---

## ADR-008: Caching Strategy - In-Memory + Next.js Cache

**Date:** 2026-03-12
**Status:** Decided

**Decision:** MVP uses Next.js built-in cache (ISR for static pages, in-memory Map for API responses). Redis can be added later if needed.

**Reasoning:**
1. Notion API rate limit (3 req/s) makes caching essential
2. In-memory cache sufficient for single-server MVP
3. Next.js ISR handles static page caching automatically
4. Avoids infrastructure complexity of Redis for MVP

---

## ADR-009: Weather API - OpenWeatherMap

**Date:** 2026-03-12
**Status:** Decided

**Decision:** OpenWeatherMap free tier for weather data.

**Reasoning:**
1. Free tier: 1000 calls/day (sufficient for MVP)
2. Simple REST API
3. Includes forecast data needed for outfit planning
4. Well-documented with TypeScript community types
