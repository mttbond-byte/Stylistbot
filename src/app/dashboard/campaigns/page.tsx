"use client";

import { useState } from "react";
import { Rocket, Loader2, Search } from "lucide-react";
import ContentIdeaCard from "@/components/ContentIdeaCard";
import type { ContentIdea } from "@/types";

export default function CampaignsPage() {
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [ideas, setIdeas] = useState<ContentIdea[]>([]);
  const [error, setError] = useState("");

  async function generateCampaign() {
    if (!topic.trim()) return;
    setLoading(true);
    setError("");

    try {
      // Search for relevant content first
      const searchRes = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: `${topic} crypto marketing campaign` }),
      });

      if (!searchRes.ok) throw new Error("Search failed");

      const { results } = await searchRes.json();
      const urls = results.map((r: { url: string }) => r.url).slice(0, 5);

      if (urls.length === 0) {
        setError("No results found for this topic.");
        return;
      }

      // Analyze the results for campaign ideas
      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ urls }),
      });

      if (!analyzeRes.ok) throw new Error("Analysis failed");

      const data = await analyzeRes.json();
      setIdeas(data.contentIdeas ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold gradient-text mb-1">Campaign Lab</h1>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Enter a topic or project. Hivemind will research the landscape and generate data-backed content strategies.
        </p>
      </div>

      <div className="flex gap-3 mb-8">
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && generateCampaign()}
          placeholder="e.g. Liquid restaking token launch, NFT marketplace rebrand..."
          className="flex-1 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
          }}
        />
        <button
          onClick={generateCampaign}
          disabled={loading}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm text-white transition-all hover:scale-105 disabled:opacity-50"
          style={{ background: "linear-gradient(135deg, var(--accent-purple), var(--accent-blue))" }}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
          Generate
        </button>
      </div>

      {error && (
        <div className="mb-6 text-xs px-3 py-2 rounded-lg" style={{ background: "rgba(239,68,68,0.1)", color: "var(--accent-red)" }}>
          {error}
        </div>
      )}

      {ideas.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-4">
          {ideas.map((idea, i) => (
            <ContentIdeaCard key={i} idea={idea} />
          ))}
        </div>
      ) : (
        !loading && (
          <div className="text-center py-20">
            <Rocket size={48} className="mx-auto mb-4 opacity-20" />
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Enter a topic to generate campaign strategies and content ideas.
            </p>
          </div>
        )
      )}
    </div>
  );
}
