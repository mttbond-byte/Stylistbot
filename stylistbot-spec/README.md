# StylistBot - AI Personal Styling Platform

## Quick Start (5 Steps)

1. **Read this README** - Understand the project scope and philosophy
2. **Review STYLISTBOT_TECHNICAL_SPEC.md** - Understand requirements and constraints
3. **Read USER_STORIES.md** - Understand who you're building for
4. **Study PROMPT_LIBRARY.md** - Understand the AI prompts
5. **Reference IMPLEMENTATION_GUIDE.md** - Decision trees and patterns

## What is StylistBot?

StylistBot is an AI-powered personal styling platform that helps users:
- **Discover their style** through photo analysis and questionnaires
- **Build a capsule wardrobe** optimized for their lifestyle
- **Get daily outfit recommendations** based on weather, occasion, and preferences
- **Track and optimize** their wardrobe over time

## Package Contents

| Document | Purpose |
|----------|---------|
| `README.md` | Orientation & quick start |
| `STYLISTBOT_TECHNICAL_SPEC.md` | Requirements & constraints |
| `USER_STORIES.md` | 3 detailed personas & journeys |
| `PROMPT_LIBRARY.md` | Production AI prompts |
| `IMPLEMENTATION_GUIDE.md` | Decision trees & patterns |

## Your Authority

### Fixed Requirements (20%)
- **OpenAI GPT-4/Vision** for AI analysis
- **Notion API** as the database layer
- **Weather integration** for outfit recommendations
- **Zapier webhooks** for automation
- **Deployable** to Vercel/Railway/Docker

### Your Decisions (80%)
- Frontend framework choice
- State management approach
- API architecture patterns
- Caching strategies
- Code organization
- Testing approach
- Authentication method
- Everything else

## Recommended Process

### Phase 1: Onboarding Agent (Week 1-2)
- Landing page
- 5-step onboarding flow
- Photo analysis with GPT-4 Vision
- Notion database integration
- Zapier automation

### Phase 2: Style Profile Agent (Week 3-4)
- Style archetype identification
- Wardrobe analysis and gap identification
- Capsule wardrobe builder

### Phase 3: Outfit Loop System (Week 5-6)
- Daily outfit generation
- Weather integration
- Recently-worn tracking
- Feedback and learning loop

## Success Criteria

### Phase 1
- Onboarding completion rate > 80%
- Photo analysis success > 95%
- Average onboarding time < 5 minutes
- Mobile responsive design

### Code Quality
- TypeScript strict mode, no `any`
- Test coverage > 70%
- Lighthouse score > 85
- API response < 500ms (p95)
- Zero critical security vulnerabilities

## Communication Guidelines

- Document all architecture decisions in `ARCHITECTURE_DECISIONS.md`
- Ask clarifying questions when requirements are ambiguous
- Prioritize: maintainability > performance > features
- Ship working software incrementally
