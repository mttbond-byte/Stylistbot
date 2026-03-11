import { NextRequest, NextResponse } from "next/server";
import { crawlSite } from "@/lib/firecrawl";
import {
  extractNarratives,
  buildCompetitorProfile,
  generateContentIdeas,
  assembleMarketIntel,
} from "@/lib/intelligence";

export async function POST(request: NextRequest) {
  try {
    const { urls, projectName } = await request.json();

    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return NextResponse.json(
        { error: "URLs array is required" },
        { status: 400 }
      );
    }

    // Crawl all competitor sites in parallel via Firecrawl
    const crawlResults = await Promise.all(
      urls.map(async (url: string) => {
        const result = await crawlSite(url, 20);
        return { url, pages: result.pages };
      })
    );

    // Build competitor profiles
    const competitors = crawlResults.map(({ url, pages }) => {
      const name = projectName ?? new URL(url).hostname.replace("www.", "");
      return buildCompetitorProfile(name, url, pages);
    });

    // Extract narratives from all scraped content
    const allPages = crawlResults.flatMap(({ pages }) =>
      pages.map((p: { url: string; markdown: string }) => ({
        url: p.url,
        markdown: p.markdown,
      }))
    );
    const narratives = extractNarratives(allPages);

    // Generate actionable content ideas
    const contentIdeas = generateContentIdeas(narratives, competitors);

    // Assemble full market intelligence
    const marketIntel = assembleMarketIntel(narratives, competitors);

    return NextResponse.json({
      marketIntel,
      contentIdeas,
      competitors,
      narratives,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Analysis failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
