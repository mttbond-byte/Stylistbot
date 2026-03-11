import { NextRequest, NextResponse } from "next/server";
import { crawlSite, mapSite } from "@/lib/firecrawl";

export async function POST(request: NextRequest) {
  try {
    const { url, maxPages = 50 } = await request.json();

    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    const [crawlResult, siteMap] = await Promise.all([
      crawlSite(url, maxPages),
      mapSite(url),
    ]);

    return NextResponse.json({
      ...crawlResult,
      siteMap,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Crawl failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
