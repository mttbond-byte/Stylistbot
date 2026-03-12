# StylistBot - AI Personal Styling Platform

An AI-powered personal styling platform that learns your style, analyzes your wardrobe, and generates weather-perfect outfit recommendations daily.

## Tech Stack

- **Framework:** Next.js 14 (App Router) with TypeScript
- **AI:** OpenAI GPT-4o / GPT-4 Vision for photo analysis and outfit generation
- **Database:** Notion API with in-memory caching (node-cache)
- **Auth:** NextAuth.js v5 with email magic links
- **Styling:** Tailwind CSS
- **State:** Zustand (UI) + React Query (server) + React Hook Form (forms)
- **Validation:** Zod
- **Weather:** OpenWeatherMap API
- **Automation:** Zapier webhooks
- **Deployment:** Vercel / Railway / Docker

## Features

### Phase 1: Onboarding Agent
- 5-step onboarding wizard (basics, body, lifestyle, photo, budget)
- GPT-4 Vision photo analysis (body type, skin tone, color recommendations)
- Notion user profile creation
- Zapier webhook automation

### Phase 2: Style Profile Agent
- 6 style archetypes (Classic, Romantic, Dramatic, Natural, Creative, Minimalist)
- AI wardrobe analysis and archetype identification
- Wardrobe gap analysis with prioritized shopping lists
- Full wardrobe management (add, edit, favorite, delete)

### Phase 3: Outfit Loop System
- Daily AI outfit generation based on wardrobe, weather, and occasion
- Weather-integrated recommendations (OpenWeatherMap)
- Recently-worn tracking (no repeats within 3 days)
- 5-star rating and feedback system for continuous learning

## Getting Started

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local
# Fill in your API keys

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENAI_API_KEY` | Yes | OpenAI API key for GPT-4o/Vision |
| `NOTION_TOKEN` | Yes | Notion integration token |
| `NOTION_USERS_DB` | Yes | Notion Users database ID |
| `NOTION_WARDROBE_DB` | Yes | Notion Wardrobe database ID |
| `NOTION_OUTFITS_DB` | Yes | Notion Outfits database ID |
| `WEATHER_API_KEY` | No | OpenWeatherMap API key |
| `NEXTAUTH_SECRET` | Yes | NextAuth.js secret |
| `ZAPIER_WEBHOOK_URL` | No | Zapier webhook URL |

## Project Structure

```
src/
├── app/                  # Next.js App Router
│   ├── api/              # API routes
│   │   ├── onboarding/   # Onboarding + photo analysis
│   │   ├── profile/      # Style profile + gap analysis
│   │   ├── wardrobe/     # CRUD wardrobe items
│   │   ├── outfits/      # Generate + rate outfits
│   │   └── weather/      # Weather data
│   ├── dashboard/        # Main dashboard
│   ├── onboarding/       # 5-step onboarding flow
│   ├── wardrobe/         # Wardrobe management
│   └── outfits/          # Outfit generation + history
├── components/           # Shared UI components
│   └── ui/               # Button, Card, Input, etc.
├── features/             # Feature modules
│   └── onboarding/       # Onboarding step components
├── lib/                  # Core libraries
│   ├── notion.ts         # Notion API client + caching
│   ├── openai.ts         # GPT-4 prompts (photo, style, gaps, outfits)
│   ├── weather.ts        # Weather API client
│   ├── zapier.ts         # Zapier webhook integration
│   ├── auth.ts           # NextAuth.js configuration
│   ├── store.ts          # Zustand stores
│   └── utils.ts          # Utilities
└── types/                # TypeScript type definitions
```

## Architecture Decisions

See [ARCHITECTURE_DECISIONS.md](./ARCHITECTURE_DECISIONS.md) for detailed ADRs.

## Deployment

### Vercel (Recommended)
```bash
npm i -g vercel
vercel
```

### Docker
```bash
docker build -t stylistbot .
docker run -p 3000:3000 --env-file .env.local stylistbot
```
