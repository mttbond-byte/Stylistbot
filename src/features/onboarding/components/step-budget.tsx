"use client";

import { useState } from "react";
import { useOnboardingStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const budgetRanges = [
  { min: 0, max: 100, label: "Under $100/mo", description: "Budget-friendly picks" },
  { min: 100, max: 300, label: "$100-$300/mo", description: "Balanced quality & value" },
  { min: 300, max: 600, label: "$300-$600/mo", description: "Quality investment pieces" },
  { min: 600, max: 1500, label: "$600+/mo", description: "Premium & designer" },
];

export function StepBudget({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const { data, updateData } = useOnboardingStore();
  const [selected, setSelected] = useState<number>(
    budgetRanges.findIndex(
      (r) => r.min === data.budget.min && r.max === data.budget.max
    ) === -1
      ? 1
      : budgetRanges.findIndex(
          (r) => r.min === data.budget.min && r.max === data.budget.max
        )
  );

  function handleNext() {
    const range = budgetRanges[selected];
    updateData({ budget: { min: range.min, max: range.max, currency: "USD" } });
    onNext();
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Monthly budget</h2>
        <p className="mt-2 text-gray-500">
          How much do you typically spend on clothing per month?
        </p>
      </div>

      <div className="space-y-3">
        {budgetRanges.map((range, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setSelected(i)}
            className={cn(
              "w-full flex items-center justify-between rounded-xl border-2 p-4 transition-all text-left",
              selected === i
                ? "border-violet-500 bg-violet-50"
                : "border-gray-200 hover:border-gray-300"
            )}
          >
            <div>
              <p className={cn(
                "font-semibold",
                selected === i ? "text-violet-700" : "text-gray-900"
              )}>
                {range.label}
              </p>
              <p className="text-sm text-gray-500">{range.description}</p>
            </div>
            <div
              className={cn(
                "h-5 w-5 rounded-full border-2 flex items-center justify-center",
                selected === i ? "border-violet-500" : "border-gray-300"
              )}
            >
              {selected === i && (
                <div className="h-2.5 w-2.5 rounded-full bg-violet-500" />
              )}
            </div>
          </button>
        ))}
      </div>

      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onBack} className="flex-1">
          Back
        </Button>
        <Button onClick={handleNext} className="flex-1" size="lg">
          Complete Setup
        </Button>
      </div>
    </div>
  );
}
