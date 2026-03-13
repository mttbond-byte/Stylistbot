"use client";

import { useState } from "react";
import { useOnboardingStore } from "@/hooks/use-onboarding-store";
import { Button } from "@/components/ui/button";

const colorOptions = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f5f5f5" },
  { name: "Navy", hex: "#1e3a5f" },
  { name: "Gray", hex: "#6b7280" },
  { name: "Beige", hex: "#d4c5a9" },
  { name: "Brown", hex: "#7c5c3c" },
  { name: "Burgundy", hex: "#800020" },
  { name: "Forest Green", hex: "#228b22" },
  { name: "Rust", hex: "#b7410e" },
  { name: "Mustard", hex: "#e1a95f" },
  { name: "Blush Pink", hex: "#de8ca5" },
  { name: "Lavender", hex: "#b57edc" },
  { name: "Coral", hex: "#ff6f61" },
  { name: "Teal", hex: "#008080" },
  { name: "Red", hex: "#dc2626" },
  { name: "Royal Blue", hex: "#4169e1" },
];

const fitOptions = [
  { value: "relaxed", label: "Relaxed", desc: "Loose, comfortable fits" },
  { value: "regular", label: "Regular", desc: "Standard, not too tight or loose" },
  { value: "tailored", label: "Tailored", desc: "Fitted, structured silhouettes" },
  { value: "mixed", label: "Mixed", desc: "Depends on the garment" },
];

const patternOptions = [
  "Solid colors",
  "Stripes",
  "Plaid/Check",
  "Florals",
  "Geometric",
  "Animal print",
  "Abstract",
  "Polka dots",
];

export function Step3Preferences() {
  const { data, updateData, nextStep, prevStep } = useOnboardingStore();
  const [colorLoves, setColorLoves] = useState<string[]>(data.colorLoves);
  const [colorAvoids, setColorAvoids] = useState<string[]>(data.colorAvoids);
  const [fitPreference, setFitPreference] = useState(data.fitPreference);
  const [patterns, setPatterns] = useState<string[]>(data.patternPreferences);

  const toggleColor = (
    color: string,
    list: string[],
    setList: (v: string[]) => void,
    otherList: string[],
    setOtherList: (v: string[]) => void
  ) => {
    if (list.includes(color)) {
      setList(list.filter((c) => c !== color));
    } else {
      setList([...list, color]);
      setOtherList(otherList.filter((c) => c !== color));
    }
  };

  const togglePattern = (pattern: string) => {
    setPatterns((prev) =>
      prev.includes(pattern)
        ? prev.filter((p) => p !== pattern)
        : [...prev, pattern]
    );
  };

  const handleContinue = () => {
    updateData({
      colorLoves,
      colorAvoids,
      fitPreference,
      patternPreferences: patterns,
    });
    nextStep();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Style Preferences</h2>
        <p className="mt-1 text-gray-500">
          Tell us what you love (and what you avoid) so we can nail your style.
        </p>
      </div>

      {/* Colors you love */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Colors you love
        </label>
        <div className="flex flex-wrap gap-2">
          {colorOptions.map((color) => (
            <button
              key={`love-${color.name}`}
              type="button"
              onClick={() =>
                toggleColor(
                  color.name,
                  colorLoves,
                  setColorLoves,
                  colorAvoids,
                  setColorAvoids
                )
              }
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs border transition-colors ${
                colorLoves.includes(color.name)
                  ? "bg-brand-50 border-brand-300 text-brand-700"
                  : "border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              <span
                className="w-3 h-3 rounded-full border border-gray-200"
                style={{ backgroundColor: color.hex }}
              />
              {color.name}
            </button>
          ))}
        </div>
      </div>

      {/* Colors to avoid */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Colors you prefer to avoid
        </label>
        <div className="flex flex-wrap gap-2">
          {colorOptions.map((color) => (
            <button
              key={`avoid-${color.name}`}
              type="button"
              onClick={() =>
                toggleColor(
                  color.name,
                  colorAvoids,
                  setColorAvoids,
                  colorLoves,
                  setColorLoves
                )
              }
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs border transition-colors ${
                colorAvoids.includes(color.name)
                  ? "bg-red-50 border-red-300 text-red-700"
                  : "border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              <span
                className="w-3 h-3 rounded-full border border-gray-200"
                style={{ backgroundColor: color.hex }}
              />
              {color.name}
            </button>
          ))}
        </div>
      </div>

      {/* Fit preference */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Preferred fit
        </label>
        <div className="grid grid-cols-2 gap-2">
          {fitOptions.map((fit) => (
            <button
              key={fit.value}
              type="button"
              onClick={() => setFitPreference(fit.value)}
              className={`px-4 py-3 rounded-xl text-left border transition-colors ${
                fitPreference === fit.value
                  ? "bg-brand-50 border-brand-300"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="text-sm font-medium text-gray-900">
                {fit.label}
              </div>
              <div className="text-xs text-gray-500">{fit.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Pattern preferences */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Pattern preferences
        </label>
        <div className="flex flex-wrap gap-2">
          {patternOptions.map((pattern) => (
            <button
              key={pattern}
              type="button"
              onClick={() => togglePattern(pattern)}
              className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                patterns.includes(pattern)
                  ? "bg-brand-50 border-brand-300 text-brand-700"
                  : "border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              {pattern}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button variant="outline" size="lg" onClick={prevStep}>
          Back
        </Button>
        <Button size="lg" className="flex-1" onClick={handleContinue}>
          Continue
        </Button>
      </div>
    </div>
  );
}
