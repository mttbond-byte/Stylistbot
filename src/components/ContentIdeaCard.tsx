"use client";

import { FileText, MessageSquare, Video, Image, Smile } from "lucide-react";
import type { ContentIdea } from "@/types";

interface ContentIdeaCardProps {
  idea: ContentIdea;
}

const formatIcons: Record<ContentIdea["format"], typeof FileText> = {
  thread: MessageSquare,
  article: FileText,
  video: Video,
  infographic: Image,
  meme: Smile,
};

export default function ContentIdeaCard({ idea }: ContentIdeaCardProps) {
  const FormatIcon = formatIcons[idea.format];

  const engagementColor =
    idea.estimatedEngagement === "high" ? "var(--accent-green)"
    : idea.estimatedEngagement === "medium" ? "var(--accent-amber)"
    : "var(--text-secondary)";

  return (
    <div
      className="rounded-xl p-4 border card-hover"
      style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
    >
      <div className="flex items-start gap-3 mb-3">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: "var(--glow-purple)" }}
        >
          <FormatIcon size={16} style={{ color: "var(--accent-purple)" }} />
        </div>
        <div>
          <h3 className="font-semibold text-sm leading-tight">{idea.title}</h3>
          <div className="flex items-center gap-2 mt-1">
            <span
              className="text-[10px] px-2 py-0.5 rounded capitalize"
              style={{ background: "var(--bg-secondary)", color: "var(--text-secondary)" }}
            >
              {idea.format}
            </span>
            <span
              className="text-[10px] px-2 py-0.5 rounded capitalize"
              style={{ background: "var(--bg-secondary)", color: "var(--text-secondary)" }}
            >
              {idea.targetChannel}
            </span>
            <span className="text-[10px] flex items-center gap-1" style={{ color: engagementColor }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: engagementColor }} />
              {idea.estimatedEngagement} engagement
            </span>
          </div>
        </div>
      </div>

      <div
        className="text-xs p-2 rounded-lg mb-3 italic"
        style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}
      >
        &ldquo;{idea.hook}&rdquo;
      </div>

      <div className="space-y-1">
        {idea.outline.map((point, i) => (
          <div key={i} className="flex items-start gap-2 text-xs" style={{ color: "var(--text-secondary)" }}>
            <span className="font-mono shrink-0" style={{ color: "var(--accent-purple)" }}>
              {i + 1}.
            </span>
            {point}
          </div>
        ))}
      </div>

      <div className="mt-3 pt-3 border-t" style={{ borderColor: "var(--border)" }}>
        <span
          className="text-[10px] px-2 py-0.5 rounded-full"
          style={{
            background: "var(--glow-blue)",
            color: "var(--accent-blue)",
            border: "1px solid var(--accent-blue)",
          }}
        >
          {idea.narrative}
        </span>
      </div>
    </div>
  );
}
