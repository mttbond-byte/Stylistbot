"use client";

import { useState } from "react";
import { Globe, Loader2, Users } from "lucide-react";
import CompetitorCard from "@/components/CompetitorCard";
import type { CompetitorProfile } from "@/types";

export default function CompetitorsPage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [competitors, setCompetitors] = useState<CompetitorProfile[]>([]);
  const [error, setError] = useState("");

  async function profileCompetitor() {
    if (!url.trim()) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ urls: [url.trim()] }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Failed to profile competitor");
      }

      const data = await res.json();
      if (data.competitors?.length > 0) {
        setCompetitors((prev) => [...data.competitors, ...prev]);
        setUrl("");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold gradient-text mb-1">Competitor Intel</h1>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Enter a competitor&apos;s website. Firecrawl will crawl it and Hivemind will build a full intelligence profile.
        </p>
      </div>

      <div className="flex gap-3 mb-8">
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && profileCompetitor()}
          placeholder="https://competitor.xyz"
          className="flex-1 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2"
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
          }}
        />
        <button
          onClick={profileCompetitor}
          disabled={loading}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm text-white transition-all hover:scale-105 disabled:opacity-50"
          style={{ background: "linear-gradient(135deg, var(--accent-purple), var(--accent-blue))" }}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Globe size={16} />}
          Profile
        </button>
      </div>

      {error && (
        <div className="mb-6 text-xs px-3 py-2 rounded-lg" style={{ background: "rgba(239,68,68,0.1)", color: "var(--accent-red)" }}>
          {error}
        </div>
      )}

      {competitors.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-4">
          {competitors.map((c, i) => (
            <CompetitorCard key={`${c.url}-${i}`} competitor={c} />
          ))}
        </div>
      ) : (
        !loading && (
          <div className="text-center py-20">
            <Users size={48} className="mx-auto mb-4 opacity-20" />
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Add a competitor URL above to generate their intelligence profile.
            </p>
          </div>
        )
      )}
    </div>
  );
}
