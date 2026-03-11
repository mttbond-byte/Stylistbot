# Hivemind — Crypto Marketing Intelligence

AI-powered marketing intelligence for crypto, powered by **Firecrawl** web data API and **Myosin DAO** collective expertise.

## What It Does

Hivemind replaces manual scraping with Firecrawl's production-grade web data API to deliver:

- **Narrative Radar** — Detect rising crypto narratives (DeFi Renaissance, AI x Crypto, RWA, etc.) by scanning web content for signal patterns
- **Competitor Intel** — Auto-profile competitors: sentiment analysis, social channels, content themes, and mindshare scoring
- **Campaign Lab** — Generate data-backed content strategies with hooks, outlines, and channel recommendations
- **Web Search** — Search the web through Firecrawl and get full-page markdown content
- **Site Crawler** — Deep-crawl entire websites with Firecrawl's `/crawl` and `/map` endpoints

## Architecture

```
URL Input → Firecrawl API (scrape/crawl/search/map) → Markdown → Intelligence Engine → UI
```

The intelligence engine extracts:
- Narrative signals from 10+ crypto macro themes
- Competitor profiles with sentiment, channels, and mindshare scores
- Content ideas targeting narrative gaps and rising trends
- Trending keywords with volume and momentum

## Setup

```bash
npm install
cp .env.example .env
# Add your Firecrawl API key to .env
npm run dev
```

Get your Firecrawl API key at [firecrawl.dev](https://firecrawl.dev).

## Tech Stack

- **Next.js 16** with App Router and TypeScript
- **Firecrawl** (`@mendable/firecrawl-js`) — scrape, crawl, search, map
- **Tailwind CSS v4** — dark-mode-first UI
- **Lucide React** — icons
- **Recharts** — data visualization

## API Routes

| Endpoint | Method | Description |
|---|---|---|
| `/api/scrape` | POST | Scrape a single URL to markdown |
| `/api/crawl` | POST | Deep-crawl a site + map all URLs |
| `/api/search` | POST | Search the web via Firecrawl |
| `/api/analyze` | POST | Full pipeline: crawl → extract narratives → profile competitors → generate content ideas |

## Firecrawl Integration

All web data collection uses Firecrawl's API instead of custom scrapers:

- `scrapeUrl()` — Single page to markdown via `/v2/scrape`
- `crawlSite()` — Recursive crawl via `/v2/crawl`
- `searchWeb()` — Web search + content via `/v2/search`
- `mapSite()` — URL discovery via `/v2/map`

See `src/lib/firecrawl.ts` for the full integration.
