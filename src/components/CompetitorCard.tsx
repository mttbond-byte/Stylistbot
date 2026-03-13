"use client";

import { ExternalLink, TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { CompetitorProfile } from "@/types";

interface CompetitorCardProps {
  competitor: CompetitorProfile;
}

export default function CompetitorCard({ competitor }: CompetitorCardProps) {
  const sentimentIcon =
    competitor.sentiment === "bullish" ? TrendingUp
    : competitor.sentiment === "bearish" ? TrendingDown
    : Minus;
  const SentimentIcon = sentimentIcon;

  const sentimentColor =
    competitor.sentiment === "bullish" ? "var(--accent-green)"
    : competitor.sentiment === "bearish" ? "var(--accent-red)"
    : "var(--accent-amber)";

  return (
    <div
      className="rounded-xl p-5 border card-hover"
      style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-bold text-base">{competitor.name}</h3>
          <a
            href={competitor.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs mt-0.5 hover:underline"
            style={{ color: "var(--accent-blue)" }}
          >
            {new URL(competitor.url).hostname}
            <ExternalLink size={10} />
          </a>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold gradient-text">{competitor.mindshareScore}</div>
          <div className="text-[10px]" style={{ color: "var(--text-secondary)" }}>Mindshare</div>
        </div>
      </div>

      <p className="text-xs mb-3 line-clamp-2" style={{ color: "var(--text-secondary)" }}>
        {competitor.description}
      </p>

      {/* Sentiment */}
      <div className="flex items-center gap-2 mb-3">
        <SentimentIcon size={14} style={{ color: sentimentColor }} />
        <span className="text-xs capitalize" style={{ color: sentimentColor }}>
          {competitor.sentiment}
        </span>
      </div>

      {/* Narratives */}
      <div className="mb-3">
        <div className="text-[10px] uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>
          Active Narratives
        </div>
        <div className="flex flex-wrap gap-1">
          {competitor.narratives.slice(0, 4).map((n) => (
            <span
              key={n}
              className="text-[10px] px-2 py-0.5 rounded-full"
              style={{
                background: "var(--glow-purple)",
                color: "var(--accent-purple)",
                border: "1px solid var(--accent-purple)",
              }}
            >
              {n}
            </span>
          ))}
        </div>
      </div>

      {/* Channels */}
      <div>
        <div className="text-[10px] uppercase tracking-wider mb-1.5" style={{ color: "var(--text-secondary)" }}>
          Channels
        </div>
        <div className="flex gap-2">
          {competitor.channels.map((ch) => (
            <a
              key={ch.platform}
              href={ch.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] px-2 py-1 rounded capitalize hover:opacity-80"
              style={{ background: "var(--bg-secondary)", color: "var(--text-secondary)" }}
            >
              {ch.platform}
            </a>
          ))}
          {competitor.channels.length === 0 && (
            <span className="text-[10px]" style={{ color: "var(--text-secondary)" }}>
              No channels detected
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
