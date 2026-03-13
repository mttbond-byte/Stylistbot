# StylistBot Technical Specification

## System Overview

StylistBot is a 3-phase AI personal styling platform that uses GPT-4 Vision for photo analysis, Notion as its database, weather APIs for context-aware recommendations, and Zapier for automation workflows.

---

## Phase 1: Onboarding Agent

### User Data Collection (5-Step Flow)

**Step 1: Welcome & Basic Info**
- Name
- Email
- Gender identity (for styling context)
- Age range
- Location (city/zip for weather)

**Step 2: Lifestyle Assessment**
- Occupation type (corporate, creative, remote, etc.)
- Typical daily activities
- Social frequency (events, dining, etc.)
- Exercise/active lifestyle level
- Budget range (monthly clothing spend)

**Step 3: Style Preferences**
- Color preferences (loves/avoids)
- Pattern preferences
- Fit preferences (relaxed, tailored, etc.)
- Brand preferences (if any)
- Style inspiration (optional image uploads)

**Step 4: Photo Analysis (GPT-4 Vision)**
- Full-body photo upload
- Body type classification (5 types: rectangle, hourglass, pear, apple, inverted triangle)
- Skin tone analysis (warm, cool, neutral)
- Color season determination
- Initial style suggestions

**Step 5: Wardrobe Snapshot**
- Current wardrobe photo uploads (optional)
- Key pieces identification
- Initial wardrobe inventory
- Missing essentials detection

### Photo Analysis Integration

```typescript
interface PhotoAnalysisRequest {
  imageUrl: string;
  analysisType: 'body_type' | 'skin_tone' | 'wardrobe_item';
  userId: string;
}

interface PhotoAnalysisResult {
  bodyType: 'rectangle' | 'hourglass' | 'pear' | 'apple' | 'inverted_triangle';
  skinTone: {
    undertone: 'warm' | 'cool' | 'neutral';
    season: 'spring' | 'summer' | 'autumn' | 'winter';
    bestColors: string[];
    avoidColors: string[];
  };
  recommendations: string[];
  confidence: number;
}
```

### Notion Integration

Four databases required:

```typescript
interface NotionUserProfile {
  id: string;
  name: string;
  email: string;
  gender: string;
  ageRange: string;
  location: string;
  occupation: string;
  budget: { min: number; max: number };
  bodyType: string;
  skinTone: string;
  colorSeason: string;
  styleArchetype: string;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

interface NotionWardrobeItem {
  id: string;
  userId: string;
  name: string;
  category: 'tops' | 'bottoms' | 'dresses' | 'outerwear' | 'shoes' | 'accessories';
  subcategory: string;
  color: string;
  pattern: string;
  season: string[];
  occasion: string[];
  imageUrl: string;
  lastWorn: string | null;
  wearCount: number;
  rating: number;
  notes: string;
}

interface NotionOutfitLog {
  id: string;
  userId: string;
  date: string;
  items: string[]; // wardrobe item IDs
  occasion: string;
  weather: {
    temp: number;
    condition: string;
    humidity: number;
  };
  rating: number | null;
  feedback: string;
  aiGenerated: boolean;
}

interface NotionStyleProfile {
  id: string;
  userId: string;
  archetype: string;
  archetypeConfidence: number;
  colorPalette: string[];
  avoidColors: string[];
  preferredFit: string;
  capsuleWardrobe: string[];
  gapAnalysis: GapItem[];
  updatedAt: string;
}
```

### Zapier Automation

Webhook triggers for:
- New user onboarding completed → Welcome email sequence
- Style profile generated → Send style guide PDF
- Daily outfit ready → Morning notification
- Wardrobe gap identified → Shopping suggestions email

```typescript
interface ZapierWebhookPayload {
  event: 'onboarding_complete' | 'profile_generated' | 'outfit_ready' | 'gap_identified';
  userId: string;
  data: Record<string, unknown>;
  timestamp: string;
}
```

---

## Phase 2: Style Profile Agent

### 6 Style Archetypes

1. **Classic** - Timeless, polished, structured silhouettes
2. **Romantic** - Soft, feminine, flowing fabrics
3. **Dramatic** - Bold, angular, statement pieces
4. **Natural** - Relaxed, organic, earthy tones
5. **Creative** - Eclectic, mixed patterns, unique combinations
6. **Minimalist** - Clean lines, neutral palette, quality over quantity

### Wardrobe Analysis
- Categorize all uploaded items
- Calculate category distribution
- Identify versatility scores per item
- Flag underutilized pieces (worn < 2x in 3 months)

### Gap Identification
- Compare wardrobe to archetype essentials
- Identify missing foundational pieces
- Prioritize by versatility and cost-effectiveness
- Generate shopping list with budget allocation

### Capsule Wardrobe Builder
- Select 30-40 core pieces from existing wardrobe
- Ensure mix-and-match compatibility
- Cover all occasions in user's lifestyle
- Calculate possible outfit combinations

---

## Phase 3: Outfit Loop System

### Daily Outfit Generation
- Morning recommendation based on:
  - Weather forecast (temperature, precipitation, conditions)
  - Calendar/occasion (if integrated)
  - Recently worn items (avoid repeats within 3 days)
  - User preferences and feedback history
  - Season and trends

### Weather Integration

```typescript
interface WeatherData {
  location: string;
  date: string;
  temperature: {
    high: number;
    low: number;
    feelsLike: number;
  };
  condition: 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'windy' | 'stormy';
  humidity: number;
  precipitation: number;
  uvIndex: number;
}

interface WeatherBasedStyling {
  layering: 'none' | 'light' | 'medium' | 'heavy';
  fabricWeight: 'lightweight' | 'medium' | 'heavy';
  waterproof: boolean;
  sunProtection: boolean;
  warmthLevel: 1 | 2 | 3 | 4 | 5;
}
```

### Recently-Worn Tracking
- Track last worn date per item
- Enforce minimum 3-day gap for repeat items
- Track wear frequency for utilization analysis
- Suggest "forgotten" items periodically

### Feedback & Learning
- Rate outfits 1-5 stars
- Optional text feedback
- Learn preferences over time
- Adjust recommendations based on patterns

---

## API Endpoints

### Onboarding
- `POST /api/users` - Create user profile
- `PUT /api/users/:id` - Update user profile
- `POST /api/users/:id/photo-analysis` - Analyze uploaded photo
- `POST /api/users/:id/onboarding/complete` - Complete onboarding

### Wardrobe
- `GET /api/users/:id/wardrobe` - Get wardrobe items
- `POST /api/users/:id/wardrobe` - Add wardrobe item
- `PUT /api/users/:id/wardrobe/:itemId` - Update item
- `DELETE /api/users/:id/wardrobe/:itemId` - Remove item

### Outfits
- `GET /api/users/:id/outfit/today` - Get today's recommendation
- `POST /api/users/:id/outfit/:outfitId/feedback` - Submit feedback

### Profile
- `GET /api/users/:id/style-profile` - Get style profile
- `POST /api/users/:id/style-profile/generate` - Generate/refresh profile

### Webhooks
- `POST /api/webhooks/zapier` - Trigger Zapier automation

---

## Performance Targets

| Metric | Target |
|--------|--------|
| Page load (LCP) | < 2.5s |
| API response (p50) | < 200ms |
| API response (p95) | < 500ms |
| Photo analysis | < 5s |
| Outfit generation | < 3s |
| Lighthouse score | > 85 |
| Uptime | > 99.5% |

---

## Cost Estimates

### Per-User Costs (Monthly)

| Service | Cost per 1K users |
|---------|-------------------|
| OpenAI API | $200-375 |
| Hosting (Vercel/Railway) | $20-40 |
| Weather API | $0-10 |
| Notion API | Free tier |
| **Total** | **$220-425** |

### Optimization Strategies
- Cache photo analysis results (one-time per user)
- Cache style profiles (refresh weekly)
- Batch weather API calls (once daily per location)
- Use GPT-3.5 for simple tasks, GPT-4 only for complex analysis
- Implement request deduplication

---

## Open Architectural Questions

1. Monorepo or separate repos?
2. SSR, SSG, or CSR for different pages?
3. Image storage solution (Cloudinary, S3, Vercel Blob)?
4. Caching strategy (in-memory, Redis, edge)?
5. Authentication approach (NextAuth, Clerk, custom)?
6. Real-time features needed? (WebSocket, SSE, polling)
7. Internationalization scope?
8. Accessibility level (WCAG AA minimum)?
9. Analytics integration?
10. Error monitoring solution?
11. Rate limiting strategy?
12. Image optimization pipeline?
13. API versioning approach?
14. Background job processing?
15. Email service provider?
16. CDN strategy?
17. Database migration strategy (if scaling beyond Notion)?
18. Mobile app considerations (PWA, React Native later)?
