export interface CompetitorProfile {
  name: string;
  url: string;
  description: string;
  narratives: string[];
  channels: SocialChannel[];
  contentThemes: string[];
  lastScraped: string;
  sentiment: "bullish" | "bearish" | "neutral";
  mindshareScore: number; // 0-100
}

export interface SocialChannel {
  platform: "twitter" | "discord" | "telegram" | "medium" | "mirror" | "farcaster";
  url: string;
  followerCount?: number;
  engagementRate?: number;
}

export interface NarrativeSignal {
  id: string;
  narrative: string;
  strength: number; // 0-100
  trend: "rising" | "falling" | "stable";
  sources: string[];
  firstSeen: string;
  relatedProjects: string[];
  keywords: string[];
}

export interface CampaignStrategy {
  id: string;
  name: string;
  objective: string;
  targetNarratives: string[];
  channels: string[];
  contentPillars: string[];
  timeline: string;
  kpis: string[];
  competitorGaps: string[];
  generatedAt: string;
}

export interface ScrapeResult {
  url: string;
  markdown: string;
  metadata: Record<string, string>;
  scrapedAt: string;
}

export interface CrawlJob {
  id: string;
  url: string;
  status: "pending" | "crawling" | "analyzing" | "complete" | "failed";
  pagesFound: number;
  pagesScraped: number;
  results: ScrapeResult[];
  startedAt: string;
  completedAt?: string;
}

export interface MarketIntel {
  topNarratives: NarrativeSignal[];
  competitors: CompetitorProfile[];
  trendingKeywords: { keyword: string; volume: number; change: number }[];
  sentimentOverview: { positive: number; neutral: number; negative: number };
  lastUpdated: string;
}

export interface ContentIdea {
  title: string;
  format: "thread" | "article" | "video" | "infographic" | "meme";
  narrative: string;
  hook: string;
  outline: string[];
  targetChannel: string;
  estimatedEngagement: "low" | "medium" | "high";
}
