"use client";

import { Brain, Zap, Globe, TrendingUp, Users, Rocket, ArrowRight } from "lucide-react";
import Link from "next/link";

const features = [
  {
    icon: Globe,
    title: "Firecrawl-Powered Scraping",
    description: "Deep-crawl any competitor site, protocol docs, or crypto media outlet. Get LLM-ready markdown instantly.",
    color: "var(--accent-blue)",
  },
  {
    icon: TrendingUp,
    title: "Narrative Radar",
    description: "Detect rising narratives before they go mainstream. Track signal strength across 10+ crypto macro themes.",
    color: "var(--accent-green)",
  },
  {
    icon: Users,
    title: "Competitor Intelligence",
    description: "Auto-profile competitors: sentiment, channels, content themes, and mindshare scores — all from their public footprint.",
    color: "var(--accent-amber)",
  },
  {
    icon: Rocket,
    title: "Campaign Lab",
    description: "Generate data-backed content strategies with hooks, outlines, and channel recommendations.",
    color: "var(--accent-purple)",
  },
  {
    icon: Zap,
    title: "Real-Time Web Search",
    description: "Search the web through Firecrawl and get full-page content, not just links. Built for research, not browsing.",
    color: "var(--accent-cyan)",
  },
  {
    icon: Brain,
    title: "847 Years of Crypto Marketing",
    description: "Backed by the collective intelligence of Myosin DAO — $5M+ in campaign learnings, distilled into signal.",
    color: "var(--accent-red)",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 0%, var(--glow-purple) 0%, transparent 60%)" }} />
        <div className="relative max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-6 text-xs"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}
          >
            <div className="w-2 h-2 rounded-full pulse-glow" style={{ background: "var(--accent-green)" }} />
            Powered by Firecrawl + Myosin DAO
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-4 tracking-tight">
            <span className="gradient-text">HIVEMIND</span>
          </h1>
          <p className="text-lg md:text-xl mb-2" style={{ color: "var(--text-primary)" }}>
            Crypto Marketing Intelligence
          </p>
          <p className="text-sm max-w-2xl mx-auto mb-8" style={{ color: "var(--text-secondary)" }}>
            Scrape competitor sites, detect rising narratives, profile market players, and generate campaign strategies —
            all powered by Firecrawl&apos;s web data API and Myosin DAO&apos;s collective marketing intelligence.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white transition-all hover:scale-105"
            style={{ background: "linear-gradient(135deg, var(--accent-purple), var(--accent-blue))" }}
          >
            Launch Intelligence Hub
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feat) => (
            <div
              key={feat.title}
              className="rounded-xl p-5 border card-hover"
              style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
            >
              <feat.icon size={24} style={{ color: feat.color }} className="mb-3" />
              <h3 className="font-semibold text-sm mb-1">{feat.title}</h3>
              <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                {feat.description}
              </p>
            </div>
          ))}
        </div>

        {/* Architecture */}
        <div className="mt-12 rounded-xl p-6 border" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
          <h2 className="font-bold text-lg mb-4 gradient-text">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-4">
            {[
              { step: "01", title: "Target", desc: "Enter competitor URLs or search queries" },
              { step: "02", title: "Crawl", desc: "Firecrawl deep-scrapes sites into markdown" },
              { step: "03", title: "Analyze", desc: "Extract narratives, sentiment, and signals" },
              { step: "04", title: "Act", desc: "Get campaign strategies and content ideas" },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="text-3xl font-bold gradient-text mb-1">{s.step}</div>
                <div className="font-semibold text-sm mb-1">{s.title}</div>
                <div className="text-xs" style={{ color: "var(--text-secondary)" }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
