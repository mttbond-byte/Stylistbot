"use client";

import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  change?: string;
  color?: string;
}

export default function StatCard({ label, value, icon: Icon, change, color = "var(--accent-purple)" }: StatCardProps) {
  return (
    <div
      className="rounded-xl p-4 border card-hover"
      style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs" style={{ color: "var(--text-secondary)" }}>{label}</span>
        <Icon size={16} style={{ color }} />
      </div>
      <div className="text-2xl font-bold" style={{ color }}>{value}</div>
      {change && (
        <div className="text-xs mt-1" style={{ color: "var(--accent-green)" }}>{change}</div>
      )}
    </div>
  );
}
