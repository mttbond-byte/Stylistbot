# StylistBot

AI-powered personal styling platform that helps users discover their style, build capsule wardrobes, and get daily outfit recommendations.

## Quick Start

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Fill in your API keys in .env

# Start development server
npm run dev

# Run tests
npm test
```

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS
- **State:** Zustand + React Hook Form + TanStack Query
- **AI:** OpenAI GPT-4 Vision
- **Database:** Notion API
- **Weather:** OpenWeatherMap
- **Automation:** Zapier Webhooks
- **Testing:** Vitest + React Testing Library

## Project Structure

```
src/
├── app/                    # Next.js App Router pages & API routes
│   ├── api/               # REST API endpoints
│   ├── dashboard/         # Main app dashboard
│   └── onboarding/        # 5-step onboarding flow
├── components/            # React components
│   ├── ui/               # Base UI components
│   ├── forms/            # Form components
│   └── features/         # Feature-specific components
├── lib/                   # Service clients & utilities
├── types/                 # TypeScript type definitions
├── hooks/                 # Custom React hooks
└── tests/                 # Test setup
```

## Architecture Decisions

See [ARCHITECTURE_DECISIONS.md](./ARCHITECTURE_DECISIONS.md) for documented decisions.

## Specification

See [stylistbot-spec/](./stylistbot-spec/) for the full specification package.
