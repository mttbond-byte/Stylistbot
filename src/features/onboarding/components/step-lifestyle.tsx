"use client";

import { useState } from "react";
import { useOnboardingStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const lifestyleOptions = [
  { id: "corporate", label: "Corporate Office", icon: "briefcase" },
  { id: "casual-office", label: "Casual Office", icon: "building" },
  { id: "remote", label: "Work from Home", icon: "home" },
  { id: "active", label: "Active / Fitness", icon: "activity" },
  { id: "social", label: "Social Events", icon: "users" },
  { id: "travel", label: "Frequent Travel", icon: "globe" },
  { id: "creative", label: "Creative Field", icon: "palette" },
  { id: "parenting", label: "Parenting", icon: "heart" },
];

const colorOptions = [
  { id: "neutrals", label: "Neutrals", colors: ["#1a1a1a", "#6b7280", "#d1d5db", "#f5f5f4"] },
  { id: "earth-tones", label: "Earth Tones", colors: ["#92400e", "#a16207", "#65a30d", "#854d0e"] },
  { id: "pastels", label: "Pastels", colors: ["#fda4af", "#c4b5fd", "#a5f3fc", "#fde68a"] },
  { id: "bold", label: "Bold Colors", colors: ["#dc2626", "#2563eb", "#16a34a", "#9333ea"] },
  { id: "jewel-tones", label: "Jewel Tones", colors: ["#991b1b", "#1e3a5f", "#065f46", "#581c87"] },
  { id: "monochrome", label: "Black & White", colors: ["#000000", "#374151", "#9ca3af", "#ffffff"] },
];

export function StepLifestyle({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const { data, updateData } = useOnboardingStore();
  const [lifestyle, setLifestyle] = useState<string[]>(data.lifestyle);
  const [colors, setColors] = useState<string[]>(data.colorPreferences);

  function toggleLifestyle(id: string) {
    setLifestyle((prev) =>
      prev.includes(id) ? prev.filter((l) => l !== id) : [...prev, id]
    );
  }

  function toggleColor(id: string) {
    setColors((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }

  function handleNext() {
    updateData({ lifestyle, colorPreferences: colors });
    onNext();
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Your lifestyle</h2>
        <p className="mt-2 text-gray-500">Select all that apply to your daily life.</p>
      </div>

      {/* Lifestyle grid */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-3">Daily activities</h3>
        <div className="grid grid-cols-2 gap-2">
          {lifestyleOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => toggleLifestyle(opt.id)}
              className={cn(
                "flex items-center gap-2 rounded-lg border-2 px-3 py-2.5 text-sm font-medium transition-all",
                lifestyle.includes(opt.id)
                  ? "border-violet-500 bg-violet-50 text-violet-700"
                  : "border-gray-200 text-gray-600 hover:border-gray-300"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Color preferences */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-3">Color preferences</h3>
        <div className="grid grid-cols-2 gap-3">
          {colorOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => toggleColor(opt.id)}
              className={cn(
                "rounded-lg border-2 p-3 transition-all",
                colors.includes(opt.id)
                  ? "border-violet-500 bg-violet-50"
                  : "border-gray-200 hover:border-gray-300"
              )}
            >
              <div className="flex gap-1 mb-2">
                {opt.colors.map((color) => (
                  <div
                    key={color}
                    className="h-5 w-5 rounded-full border border-gray-200"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <p className="text-xs font-medium text-gray-700">{opt.label}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onBack} className="flex-1">
          Back
        </Button>
        <Button
          onClick={handleNext}
          className="flex-1"
          size="lg"
          disabled={lifestyle.length === 0}
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
