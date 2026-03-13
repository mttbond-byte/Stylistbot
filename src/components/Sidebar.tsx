"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Brain,
  BarChart3,
  Users,
  TrendingUp,
  Rocket,
  Search,
  Globe,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Intelligence Hub", icon: Brain },
  { href: "/dashboard/narratives", label: "Narrative Radar", icon: TrendingUp },
  { href: "/dashboard/competitors", label: "Competitor Intel", icon: Users },
  { href: "/dashboard/campaigns", label: "Campaign Lab", icon: Rocket },
  { href: "/dashboard/search", label: "Web Search", icon: Search },
  { href: "/dashboard/crawl", label: "Site Crawler", icon: Globe },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`fixed left-0 top-0 h-screen flex flex-col border-r transition-all duration-300 z-50 ${
        collapsed ? "w-16" : "w-64"
      }`}
      style={{
        background: "var(--bg-secondary)",
        borderColor: "var(--border)",
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 p-4 border-b" style={{ borderColor: "var(--border)" }}>
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: "linear-gradient(135deg, var(--accent-purple), var(--accent-blue))" }}
        >
          <Brain size={18} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <h1 className="text-sm font-bold gradient-text">HIVEMIND</h1>
            <p className="text-[10px]" style={{ color: "var(--text-secondary)" }}>
              by Myosin DAO
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                active ? "glow-purple" : "card-hover"
              }`}
              style={{
                background: active ? "var(--accent-purple)" : "transparent",
                color: active ? "white" : "var(--text-secondary)",
              }}
              title={collapsed ? label : undefined}
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span>{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="p-3 border-t flex items-center justify-center"
        style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>

      {/* Status Bar */}
      {!collapsed && (
        <div className="p-3 border-t" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full pulse-glow" style={{ background: "var(--accent-green)" }} />
            <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Firecrawl Connected
            </span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <BarChart3 size={12} style={{ color: "var(--text-secondary)" }} />
            <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
              847 yrs crypto marketing data
            </span>
          </div>
        </div>
      )}
    </aside>
  );
}
