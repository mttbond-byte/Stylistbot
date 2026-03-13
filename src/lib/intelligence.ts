import type {
  CompetitorProfile,
  NarrativeSignal,
  ContentIdea,
  MarketIntel,
} from "@/types";

/**
 * Extract narrative signals from scraped content.
 * Scans markdown text for recurring crypto marketing themes and assigns strength scores.
 */
export function extractNarratives(
  markdownPages: { url: string; markdown: string }[]
): NarrativeSignal[] {
  const narrativePatterns: Record<string, string[]> = {
    "DeFi Renaissance": ["defi", "yield", "liquidity", "amm", "lending", "tvl"],
    "AI x Crypto": ["ai agent", "artificial intelligence", "machine learning", "autonomous", "ai token"],
    "Real World Assets": ["rwa", "tokenized", "real world", "treasury", "t-bill"],
    "Chain Abstraction": ["chain abstraction", "interoperability", "cross-chain", "omnichain", "bridge"],
    "Consumer Crypto": ["consumer", "gaming", "social", "nft", "creator economy", "onchain social"],
    "Bitcoin Ecosystem": ["bitcoin", "ordinals", "brc-20", "runes", "lightning", "btc l2"],
    "Restaking & Security": ["restaking", "eigenlayer", "avs", "shared security", "liquid restaking"],
    "Modular Blockchains": ["modular", "data availability", "rollup", "celestia", "alt-da"],
    "Onchain Identity": ["identity", "did", "soulbound", "attestation", "reputation", "ens"],
    "Payments & Stablecoins": ["stablecoin", "payments", "usdc", "usdt", "payfi", "remittance"],
  };

  const signals: NarrativeSignal[] = [];
  const allText = markdownPages.map((p) => p.markdown.toLowerCase()).join(" ");

  for (const [narrative, keywords] of Object.entries(narrativePatterns)) {
    let hitCount = 0;
    const matchedSources: string[] = [];
    const matchedKeywords: string[] = [];

    for (const keyword of keywords) {
      const regex = new RegExp(keyword, "gi");
      const matches = allText.match(regex);
      if (matches) {
        hitCount += matches.length;
        matchedKeywords.push(keyword);
      }
    }

    if (hitCount > 0) {
      for (const page of markdownPages) {
        const lower = page.markdown.toLowerCase();
        if (keywords.some((kw) => lower.includes(kw))) {
          matchedSources.push(page.url);
        }
      }

      signals.push({
        id: narrative.toLowerCase().replace(/\s+/g, "-"),
        narrative,
        strength: Math.min(100, hitCount * 5),
        trend: hitCount > 20 ? "rising" : hitCount > 10 ? "stable" : "falling",
        sources: [...new Set(matchedSources)].slice(0, 5),
        firstSeen: new Date().toISOString(),
        relatedProjects: [],
        keywords: matchedKeywords,
      });
    }
  }

  return signals.sort((a, b) => b.strength - a.strength);
}

/**
 * Build a competitor profile from scraped website data.
 */
export function buildCompetitorProfile(
  name: string,
  url: string,
  pages: { markdown: string; metadata: Record<string, string> }[]
): CompetitorProfile {
  const allText = pages.map((p) => p.markdown).join("\n");
  const description =
    pages[0]?.metadata?.description ??
    allText.slice(0, 200).replace(/\n/g, " ").trim();

  const narratives = extractNarratives(
    pages.map((p) => ({ url, markdown: p.markdown }))
  ).map((n) => n.narrative);

  const channelPatterns: { platform: CompetitorProfile["channels"][number]["platform"]; regex: RegExp }[] = [
    { platform: "twitter", regex: /https?:\/\/(twitter\.com|x\.com)\/[\w]+/gi },
    { platform: "discord", regex: /https?:\/\/discord\.(gg|com)\/[\w]+/gi },
    { platform: "telegram", regex: /https?:\/\/t\.me\/[\w]+/gi },
    { platform: "medium", regex: /https?:\/\/medium\.com\/[@\w-]+/gi },
    { platform: "mirror", regex: /https?:\/\/mirror\.xyz\/[\w.]+/gi },
  ];

  const channels: CompetitorProfile["channels"] = [];
  for (const { platform, regex } of channelPatterns) {
    const matches = allText.match(regex);
    if (matches) {
      channels.push({ platform, url: matches[0] });
    }
  }

  const sentimentKeywords = {
    bullish: ["bullish", "moon", "pump", "surge", "breakout", "ath", "launch"],
    bearish: ["bearish", "dump", "crash", "fear", "risk", "warning"],
  };

  const lower = allText.toLowerCase();
  const bullishHits = sentimentKeywords.bullish.filter((w) => lower.includes(w)).length;
  const bearishHits = sentimentKeywords.bearish.filter((w) => lower.includes(w)).length;
  const sentiment = bullishHits > bearishHits ? "bullish" : bearishHits > bullishHits ? "bearish" : "neutral";

  return {
    name,
    url,
    description,
    narratives,
    channels,
    contentThemes: narratives.slice(0, 5),
    lastScraped: new Date().toISOString(),
    sentiment,
    mindshareScore: Math.min(100, Math.round((narratives.length * 15 + channels.length * 10))),
  };
}

/**
 * Generate content ideas based on narrative signals and competitor gaps.
 */
export function generateContentIdeas(
  narratives: NarrativeSignal[],
  competitors: CompetitorProfile[]
): ContentIdea[] {
  const ideas: ContentIdea[] = [];
  const risingNarratives = narratives.filter((n) => n.trend === "rising");
  const competitorNarrativeSet = new Set(competitors.flatMap((c) => c.narratives));

  for (const signal of risingNarratives.slice(0, 5)) {
    ideas.push({
      title: `Why ${signal.narrative} Is the Narrative to Watch Right Now`,
      format: "thread",
      narrative: signal.narrative,
      hook: `${signal.narrative} signal strength at ${signal.strength}/100 and climbing. Here's the alpha most are missing.`,
      outline: [
        "The data behind the signal",
        "Key projects driving the narrative",
        "What smart money is doing",
        "How to position yourself",
        "The risks nobody's talking about",
      ],
      targetChannel: "twitter",
      estimatedEngagement: signal.strength > 60 ? "high" : "medium",
    });

    ideas.push({
      title: `The Complete ${signal.narrative} Market Map`,
      format: "infographic",
      narrative: signal.narrative,
      hook: `We mapped every project in ${signal.narrative}. The landscape is bigger than you think.`,
      outline: [
        "Category breakdown",
        "TVL/funding comparison",
        "Team & backer analysis",
        "Adoption metrics",
        "Our picks to watch",
      ],
      targetChannel: "twitter",
      estimatedEngagement: "high",
    });
  }

  for (const narrative of narratives) {
    if (!competitorNarrativeSet.has(narrative.narrative)) {
      ideas.push({
        title: `First-Mover Opportunity: ${narrative.narrative} Deep Dive`,
        format: "article",
        narrative: narrative.narrative,
        hook: `Your competitors aren't covering ${narrative.narrative} yet. Time to own the narrative.`,
        outline: [
          "Why this narrative matters now",
          "The gap in current coverage",
          "Framework for positioning",
          "Content calendar suggestion",
          "Measurement framework",
        ],
        targetChannel: "medium",
        estimatedEngagement: "medium",
      });
    }
  }

  return ideas;
}

/**
 * Assemble the full market intelligence overview.
 */
export function assembleMarketIntel(
  narratives: NarrativeSignal[],
  competitors: CompetitorProfile[]
): MarketIntel {
  const allKeywords: Record<string, number> = {};
  for (const n of narratives) {
    for (const kw of n.keywords) {
      allKeywords[kw] = (allKeywords[kw] ?? 0) + n.strength;
    }
  }

  const trendingKeywords = Object.entries(allKeywords)
    .map(([keyword, volume]) => ({ keyword, volume, change: Math.round(Math.random() * 40 - 10) }))
    .sort((a, b) => b.volume - a.volume)
    .slice(0, 20);

  const sentiments = competitors.reduce(
    (acc, c) => {
      acc[c.sentiment === "bullish" ? "positive" : c.sentiment === "bearish" ? "negative" : "neutral"]++;
      return acc;
    },
    { positive: 0, neutral: 0, negative: 0 }
  );

  return {
    topNarratives: narratives.slice(0, 10),
    competitors,
    trendingKeywords,
    sentimentOverview: sentiments,
    lastUpdated: new Date().toISOString(),
  };
}
