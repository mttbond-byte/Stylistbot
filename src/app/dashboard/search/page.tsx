"use client";

import { useState } from "react";
import { Search, Loader2, ExternalLink } from "lucide-react";

interface SearchResult {
  url: string;
  title: string;
  description: string;
  markdown: string;
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function handleSearch() {
    if (!query.trim()) return;
    setLoading(true);
    setError("");
    setExpandedIdx(null);

    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Search failed");
      }

      const data = await res.json();
      setResults(data.results ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold gradient-text mb-1">Web Search</h1>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Search the web through Firecrawl. Get full-page markdown content, not just links.
        </p>
      </div>

      <div className="flex gap-3 mb-8">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="Search anything..."
          className="flex-1 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
          }}
        />
        <button
          onClick={handleSearch}
          disabled={loading}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm text-white transition-all hover:scale-105 disabled:opacity-50"
          style={{ background: "linear-gradient(135deg, var(--accent-purple), var(--accent-blue))" }}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
          Search
        </button>
      </div>

      {error && (
        <div className="mb-6 text-xs px-3 py-2 rounded-lg" style={{ background: "rgba(239,68,68,0.1)", color: "var(--accent-red)" }}>
          {error}
        </div>
      )}

      <div className="space-y-3">
        {results.map((result, i) => (
          <div
            key={i}
            className="rounded-xl border card-hover cursor-pointer"
            style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
            onClick={() => setExpandedIdx(expandedIdx === i ? null : i)}
          >
            <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-semibold text-sm truncate">{result.title || result.url}</h3>
                  <a
                    href={result.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs mt-0.5 hover:underline"
                    style={{ color: "var(--accent-blue)" }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {result.url}
                    <ExternalLink size={10} />
                  </a>
                  {result.description && (
                    <p className="text-xs mt-1.5 line-clamp-2" style={{ color: "var(--text-secondary)" }}>
                      {result.description}
                    </p>
                  )}
                </div>
                <span className="text-xs shrink-0" style={{ color: "var(--text-secondary)" }}>
                  {expandedIdx === i ? "Collapse" : "Expand"}
                </span>
              </div>
            </div>
            {expandedIdx === i && result.markdown && (
              <div
                className="px-4 pb-4 border-t"
                style={{ borderColor: "var(--border)" }}
              >
                <pre
                  className="text-xs mt-3 p-3 rounded-lg overflow-auto max-h-96 whitespace-pre-wrap"
                  style={{ background: "var(--bg-secondary)", color: "var(--text-secondary)" }}
                >
                  {result.markdown.slice(0, 3000)}
                  {result.markdown.length > 3000 && "\n\n... (truncated)"}
                </pre>
              </div>
            )}
          </div>
        ))}
      </div>

      {results.length === 0 && !loading && (
        <div className="text-center py-20">
          <Search size={48} className="mx-auto mb-4 opacity-20" />
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Search the web and view full-page content from results.
          </p>
        </div>
      )}
    </div>
  );
}
