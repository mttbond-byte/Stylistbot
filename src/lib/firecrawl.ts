import Firecrawl from "@mendable/firecrawl-js";

let firecrawlInstance: Firecrawl | null = null;

export function getFirecrawl(): Firecrawl {
  if (!firecrawlInstance) {
    const apiKey = process.env.FIRECRAWL_API_KEY;
    if (!apiKey) {
      throw new Error(
        "FIRECRAWL_API_KEY is not set. Get your key at https://firecrawl.dev"
      );
    }
    firecrawlInstance = new Firecrawl({ apiKey });
  }
  return firecrawlInstance;
}

export async function scrapeUrl(url: string) {
  const fc = getFirecrawl();
  const result = await fc.scrape(url, {
    formats: ["markdown"],
  });

  return {
    url,
    markdown: result.markdown ?? "",
    metadata: result.metadata ?? {},
    scrapedAt: new Date().toISOString(),
  };
}

export async function crawlSite(url: string, maxPages = 50) {
  const fc = getFirecrawl();
  const result = await fc.crawl(url, {
    limit: maxPages,
    scrapeOptions: {
      formats: ["markdown"],
    },
  });

  return {
    pages: (result.data ?? []).map((page) => ({
      url: page.metadata?.sourceURL ?? url,
      markdown: page.markdown ?? "",
      metadata: (page.metadata as Record<string, string>) ?? {},
      scrapedAt: new Date().toISOString(),
    })),
    totalPages: (result.data ?? []).length,
  };
}

export async function searchWeb(query: string) {
  const fc = getFirecrawl();
  const result = await fc.search(query, {
    limit: 10,
    scrapeOptions: {
      formats: ["markdown"],
    },
  });

  return (result.web ?? []).map((item) => {
    const rec = item as Record<string, unknown>;
    return {
      url: (rec.url as string) ?? "",
      title: (rec.title as string) ?? "",
      markdown: (rec.markdown as string) ?? "",
      description: (rec.description as string) ?? "",
    };
  });
}

export async function mapSite(url: string) {
  const fc = getFirecrawl();
  const result = await fc.map(url);
  return (result.links ?? []).map((link) => link.url);
}
