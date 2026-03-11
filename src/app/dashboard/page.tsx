"use client";

import { useState } from "react";
import {
  Brain,
  TrendingUp,
  Users,
  Globe,
  Search,
  Loader2,
} from "lucide-react";
import StatCard from "@/components/StatCard";
import NarrativeCard from "@/components/NarrativeCard";
import CompetitorCard from "@/components/CompetitorCard";
import ContentIdeaCard from "@/components/ContentIdeaCard";
import type { MarketIntel, ContentIdea } from "@/types";

export default function DashboardPage() {
  const [urls, setUrls] = useState("");
  const [loading, setLoading] = useState(false);
  const [intel, setIntel] = useState<MarketIntel | null>(null);
  const [ideas, setIdeas] = useState<ContentIdea[]>([]);
  const [error, setError] = useState("");

  async function runAnalysis() {
    setLoading(true);
    setError("");
    try {
      const urlList = urls
        .split("\n")
        .map((u) => u.trim())
        .filter(Boolean);

      if (urlList.length === 0) {
        setError("Enter at least one URL to analyze.");
        return;
      }

      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ urls: urlList }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Analysis failed");
      }

      const data = await res.json();
      setIntel(data.marketIntel);
      setIdeas(data.contentIdeas);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold gradient-text mb-1">Intelligence Hub</h1>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Drop competitor URLs below. Hivemind will crawl, analyze, and generate actionable marketing intelligence.
        </p>
      </div>

      {/* Input Section */}
      <div
        className="rounded-xl p-5 border mb-8"
        style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
      >
        <label className="block text-sm font-semibold mb-2">Target URLs</label>
        <textarea
          value={urls}
          onChange={(e) => setUrls(e.target.value)}
          placeholder={"https://competitor-one.xyz\nhttps://competitor-two.io\nhttps://some-protocol.finance"}
          rows={4}
          className="w-full rounded-lg p-3 text-sm resize-none focus:outline-none focus:ring-2"
          style={{
            background: "var(--bg-secondary)",
            color: "var(--text-primary)",
            border: "1px solid var(--border)",
          }}
        />
        <div className="flex items-center justify-between mt-3">
          <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
            One URL per line. Firecrawl will deep-crawl each site (up to 20 pages).
          </span>
          <button
            onClick={runAnalysis}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm text-white transition-all hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
            style={{ background: "linear-gradient(135deg, var(--accent-purple), var(--accent-blue))" }}
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Search size={16} />
                Run Analysis
              </>
            )}
          </button>
        </div>
        {error && (
          <div className="mt-3 text-xs px-3 py-2 rounded-lg" style={{ background: "rgba(239,68,68,0.1)", color: "var(--accent-red)" }}>
            {error}
          </div>
        )}
      </div>

      {/* Results */}
      {intel && (
        <div className="space-y-8 fade-in">
          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              label="Narratives Detected"
              value={intel.topNarratives.length}
              icon={TrendingUp}
              color="var(--accent-green)"
            />
            <StatCard
              label="Competitors Profiled"
              value={intel.competitors.length}
              icon={Users}
              color="var(--accent-blue)"
            />
            <StatCard
              label="Trending Keywords"
              value={intel.trendingKeywords.length}
              icon={Brain}
              color="var(--accent-purple)"
            />
            <StatCard
              label="Content Ideas"
              value={ideas.length}
              icon={Globe}
              color="var(--accent-amber)"
            />
          </div>

          {/* Narratives */}
          <section>
            <h2 className="text-lg font-bold mb-4">Narrative Signals</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {intel.topNarratives.map((n, i) => (
                <NarrativeCard key={n.id} signal={n} rank={i} />
              ))}
            </div>
          </section>

          {/* Competitors */}
          <section>
            <h2 className="text-lg font-bold mb-4">Competitor Profiles</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {intel.competitors.map((c) => (
                <CompetitorCard key={c.url} competitor={c} />
              ))}
            </div>
          </section>

          {/* Trending Keywords */}
          <section>
            <h2 className="text-lg font-bold mb-4">Trending Keywords</h2>
            <div className="flex flex-wrap gap-2">
              {intel.trendingKeywords.map((kw) => (
                <span
                  key={kw.keyword}
                  className="text-xs px-3 py-1.5 rounded-full border"
                  style={{
                    background: "var(--bg-card)",
                    borderColor: "var(--border)",
                    color: kw.change > 0 ? "var(--accent-green)" : "var(--text-secondary)",
                  }}
                >
                  {kw.keyword}
                  <span className="ml-1 opacity-60">
                    {kw.change > 0 ? "+" : ""}
                    {kw.change}%
                  </span>
                </span>
              ))}
            </div>
          </section>

          {/* Content Ideas */}
          <section>
            <h2 className="text-lg font-bold mb-4">Generated Content Ideas</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {ideas.map((idea, i) => (
                <ContentIdeaCard key={i} idea={idea} />
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Empty State */}
      {!intel && !loading && (
        <div className="text-center py-20">
          <Brain size={48} className="mx-auto mb-4 opacity-20" />
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Enter competitor URLs above and hit &ldquo;Run Analysis&rdquo; to generate intelligence.
          </p>
        </div>
      )}
    </div>
  );
}
