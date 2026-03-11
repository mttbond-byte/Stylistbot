"use client";

import { useState } from "react";
import { Search, Loader2, TrendingUp } from "lucide-react";
import NarrativeCard from "@/components/NarrativeCard";
import type { NarrativeSignal } from "@/types";

export default function NarrativesPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [narratives, setNarratives] = useState<NarrativeSignal[]>([]);
  const [error, setError] = useState("");

  async function searchNarratives() {
    if (!query.trim()) return;
    setLoading(true);
    setError("");

    try {
      // Use Firecrawl search to find content, then analyze for narratives
      const searchRes = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: `${query} crypto narrative trend` }),
      });

      if (!searchRes.ok) throw new Error("Search failed");

      const { results } = await searchRes.json();
      const urls = results.map((r: { url: string }) => r.url).slice(0, 5);

      if (urls.length === 0) {
        setError("No results found. Try a different query.");
        return;
      }

      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ urls }),
      });

      if (!analyzeRes.ok) throw new Error("Analysis failed");

      const data = await analyzeRes.json();
      setNarratives(data.narratives ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold gradient-text mb-1">Narrative Radar</h1>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Search for any crypto topic. Hivemind will scrape the latest content and detect active narrative signals.
        </p>
      </div>

      <div className="flex gap-3 mb-8">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && searchNarratives()}
          placeholder="e.g. DeFi restaking, AI agents crypto, RWA tokenization..."
          className="flex-1 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
          }}
        />
        <button
          onClick={searchNarratives}
          disabled={loading}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm text-white transition-all hover:scale-105 disabled:opacity-50"
          style={{ background: "linear-gradient(135deg, var(--accent-purple), var(--accent-blue))" }}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
          Scan
        </button>
      </div>

      {error && (
        <div className="mb-6 text-xs px-3 py-2 rounded-lg" style={{ background: "rgba(239,68,68,0.1)", color: "var(--accent-red)" }}>
          {error}
        </div>
      )}

      {narratives.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {narratives.map((n, i) => (
            <NarrativeCard key={n.id} signal={n} rank={i} />
          ))}
        </div>
      ) : (
        !loading && (
          <div className="text-center py-20">
            <TrendingUp size={48} className="mx-auto mb-4 opacity-20" />
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Search for a topic to detect narrative signals across the web.
            </p>
          </div>
        )
      )}
    </div>
  );
}
