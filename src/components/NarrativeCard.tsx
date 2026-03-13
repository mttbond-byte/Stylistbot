"use client";

import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { NarrativeSignal } from "@/types";

interface NarrativeCardProps {
  signal: NarrativeSignal;
  rank: number;
}

export default function NarrativeCard({ signal, rank }: NarrativeCardProps) {
  const TrendIcon =
    signal.trend === "rising"
      ? TrendingUp
      : signal.trend === "falling"
        ? TrendingDown
        : Minus;

  const trendColor =
    signal.trend === "rising"
      ? "var(--accent-green)"
      : signal.trend === "falling"
        ? "var(--accent-red)"
        : "var(--accent-amber)";

  const strengthColor =
    signal.strength > 70
      ? "var(--accent-green)"
      : signal.strength > 40
        ? "var(--accent-amber)"
        : "var(--accent-red)";

  return (
    <div
      className="rounded-xl p-4 border card-hover fade-in"
      style={{
        background: "var(--bg-card)",
        borderColor: "var(--border)",
        animationDelay: `${rank * 100}ms`,
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span
            className="text-xs font-mono px-2 py-0.5 rounded"
            style={{ background: "var(--bg-secondary)", color: "var(--text-secondary)" }}
          >
            #{rank + 1}
          </span>
          <h3 className="font-semibold text-sm">{signal.narrative}</h3>
        </div>
        <div className="flex items-center gap-1" style={{ color: trendColor }}>
          <TrendIcon size={14} />
          <span className="text-xs capitalize">{signal.trend}</span>
        </div>
      </div>

      {/* Strength Bar */}
      <div className="mb-3">
        <div className="flex justify-between text-xs mb-1">
          <span style={{ color: "var(--text-secondary)" }}>Signal Strength</span>
          <span style={{ color: strengthColor }}>{signal.strength}/100</span>
        </div>
        <div className="h-1.5 rounded-full" style={{ background: "var(--bg-secondary)" }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${signal.strength}%`,
              background: `linear-gradient(90deg, ${strengthColor}, ${trendColor})`,
            }}
          />
        </div>
      </div>

      {/* Keywords */}
      <div className="flex flex-wrap gap-1">
        {signal.keywords.slice(0, 4).map((kw) => (
          <span
            key={kw}
            className="text-[10px] px-2 py-0.5 rounded-full"
            style={{
              background: "var(--bg-secondary)",
              color: "var(--text-secondary)",
              border: "1px solid var(--border)",
            }}
          >
            {kw}
          </span>
        ))}
      </div>

      {/* Sources count */}
      {signal.sources.length > 0 && (
        <div className="mt-2 text-[10px]" style={{ color: "var(--text-secondary)" }}>
          {signal.sources.length} source{signal.sources.length > 1 ? "s" : ""} detected
        </div>
      )}
    </div>
  );
}
