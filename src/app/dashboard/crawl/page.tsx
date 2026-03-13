"use client";

import { useState } from "react";
import { Globe, Loader2, FileText, Map } from "lucide-react";

interface CrawlResult {
  pages: { url: string; markdown: string; metadata: Record<string, string> }[];
  totalPages: number;
  siteMap: string[];
}

export default function CrawlPage() {
  const [url, setUrl] = useState("");
  const [maxPages, setMaxPages] = useState(20);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CrawlResult | null>(null);
  const [expandedPage, setExpandedPage] = useState<number | null>(null);
  const [showMap, setShowMap] = useState(false);
  const [error, setError] = useState("");

  async function handleCrawl() {
    if (!url.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/crawl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim(), maxPages }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Crawl failed");
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold gradient-text mb-1">Site Crawler</h1>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Deep-crawl any website with Firecrawl. Get full-page markdown for every page discovered.
        </p>
      </div>

      <div
        className="rounded-xl p-5 border mb-8"
        style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
      >
        <div className="flex gap-3 mb-3">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCrawl()}
            placeholder="https://example.com"
            className="flex-1 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
            style={{
              background: "var(--bg-secondary)",
              border: "1px solid var(--border)",
              color: "var(--text-primary)",
            }}
          />
          <button
            onClick={handleCrawl}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm text-white transition-all hover:scale-105 disabled:opacity-50"
            style={{ background: "linear-gradient(135deg, var(--accent-purple), var(--accent-blue))" }}
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Globe size={16} />}
            Crawl
          </button>
        </div>
        <div className="flex items-center gap-3">
          <label className="text-xs" style={{ color: "var(--text-secondary)" }}>Max pages:</label>
          <input
            type="number"
            value={maxPages}
            onChange={(e) => setMaxPages(Number(e.target.value))}
            min={1}
            max={100}
            className="w-20 rounded px-2 py-1 text-xs"
            style={{
              background: "var(--bg-secondary)",
              border: "1px solid var(--border)",
              color: "var(--text-primary)",
            }}
          />
        </div>
      </div>

      {error && (
        <div className="mb-6 text-xs px-3 py-2 rounded-lg" style={{ background: "rgba(239,68,68,0.1)", color: "var(--accent-red)" }}>
          {error}
        </div>
      )}

      {result && (
        <div className="fade-in">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div
              className="rounded-xl p-4 border"
              style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
            >
              <div className="flex items-center gap-2 mb-1">
                <FileText size={16} style={{ color: "var(--accent-blue)" }} />
                <span className="text-xs" style={{ color: "var(--text-secondary)" }}>Pages Scraped</span>
              </div>
              <div className="text-2xl font-bold" style={{ color: "var(--accent-blue)" }}>
                {result.totalPages}
              </div>
            </div>
            <div
              className="rounded-xl p-4 border"
              style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
            >
              <div className="flex items-center gap-2 mb-1">
                <Map size={16} style={{ color: "var(--accent-green)" }} />
                <span className="text-xs" style={{ color: "var(--text-secondary)" }}>URLs Discovered</span>
              </div>
              <div className="text-2xl font-bold" style={{ color: "var(--accent-green)" }}>
                {result.siteMap.length}
              </div>
            </div>
          </div>

          {/* Site Map Toggle */}
          {result.siteMap.length > 0 && (
            <div className="mb-6">
              <button
                onClick={() => setShowMap(!showMap)}
                className="text-xs px-3 py-1.5 rounded-lg"
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                  color: "var(--text-secondary)",
                }}
              >
                {showMap ? "Hide" : "Show"} Site Map ({result.siteMap.length} URLs)
              </button>
              {showMap && (
                <div
                  className="mt-3 p-3 rounded-lg max-h-64 overflow-auto"
                  style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
                >
                  {result.siteMap.map((link, i) => (
                    <div key={i} className="text-xs py-0.5">
                      <a
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                        style={{ color: "var(--accent-blue)" }}
                      >
                        {link}
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Crawled Pages */}
          <h2 className="text-lg font-bold mb-4">Crawled Pages</h2>
          <div className="space-y-3">
            {result.pages.map((page, i) => (
              <div
                key={i}
                className="rounded-xl border card-hover cursor-pointer"
                style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
                onClick={() => setExpandedPage(expandedPage === i ? null : i)}
              >
                <div className="p-4 flex items-center justify-between">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm truncate">
                      {page.metadata?.title ?? page.url}
                    </h3>
                    <p className="text-xs truncate" style={{ color: "var(--text-secondary)" }}>
                      {page.url}
                    </p>
                  </div>
                  <span className="text-xs shrink-0 ml-3" style={{ color: "var(--text-secondary)" }}>
                    {Math.round(page.markdown.length / 1000)}k chars
                  </span>
                </div>
                {expandedPage === i && (
                  <div className="px-4 pb-4 border-t" style={{ borderColor: "var(--border)" }}>
                    <pre
                      className="text-xs mt-3 p-3 rounded-lg overflow-auto max-h-96 whitespace-pre-wrap"
                      style={{ background: "var(--bg-secondary)", color: "var(--text-secondary)" }}
                    >
                      {page.markdown.slice(0, 5000)}
                      {page.markdown.length > 5000 && "\n\n... (truncated)"}
                    </pre>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {!result && !loading && (
        <div className="text-center py-20">
          <Globe size={48} className="mx-auto mb-4 opacity-20" />
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Enter a URL to deep-crawl the entire site with Firecrawl.
          </p>
        </div>
      )}
    </div>
  );
}
