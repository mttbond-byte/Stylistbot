"use client";

import { useState } from "react";
import { useOnboardingStore } from "@/hooks/use-onboarding-store";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { OccupationOptions } from "@/types/user";

const activityOptions = [
  "Office/Corporate",
  "Client Meetings",
  "Casual Fridays",
  "Work from Home",
  "Creative Studio",
  "Dining Out",
  "Date Nights",
  "Fitness/Gym",
  "Outdoor Activities",
  "Travel",
  "Gallery/Events",
  "Weekend Errands",
];

export function Step2Lifestyle() {
  const { data, updateData, nextStep, prevStep, userId } = useOnboardingStore();
  const [selectedActivities, setSelectedActivities] = useState<string[]>(
    data.lifestyleActivities
  );
  const [occupation, setOccupation] = useState(data.occupation);
  const [socialFrequency, setSocialFrequency] = useState(data.socialFrequency);
  const [budgetMin, setBudgetMin] = useState(data.budgetMin || 100);
  const [budgetMax, setBudgetMax] = useState(data.budgetMax || 400);
  const [saving, setSaving] = useState(false);

  const toggleActivity = (activity: string) => {
    setSelectedActivities((prev) =>
      prev.includes(activity)
        ? prev.filter((a) => a !== activity)
        : [...prev, activity]
    );
  };

  const handleContinue = async () => {
    setSaving(true);
    const updates = {
      occupation,
      lifestyleActivities: selectedActivities,
      socialFrequency,
      budgetMin,
      budgetMax,
    };

    if (userId) {
      try {
        await fetch(`/api/users/${userId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
        });
      } catch (error) {
        console.error("Failed to update profile:", error);
      }
    }

    updateData(updates);
    setSaving(false);
    nextStep();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Your Lifestyle</h2>
        <p className="mt-1 text-gray-500">
          Help us understand your daily life so we can recommend outfits that
          actually work.
        </p>
      </div>

      <Select
        id="occupation"
        label="What do you do?"
        placeholder="Select your occupation type..."
        value={occupation}
        onChange={(e) => setOccupation(e.target.value)}
        options={OccupationOptions.map((o) => ({
          value: o,
          label: o.charAt(0).toUpperCase() + o.slice(1),
        }))}
      />

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Typical activities (select all that apply)
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {activityOptions.map((activity) => (
            <button
              key={activity}
              type="button"
              onClick={() => toggleActivity(activity)}
              className={`px-3 py-2 rounded-xl text-sm border transition-colors ${
                selectedActivities.includes(activity)
                  ? "bg-brand-50 border-brand-300 text-brand-700"
                  : "border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              {activity}
            </button>
          ))}
        </div>
      </div>

      <Select
        id="socialFrequency"
        label="How often do you attend social events?"
        value={socialFrequency}
        onChange={(e) => setSocialFrequency(e.target.value)}
        placeholder="Select..."
        options={[
          { value: "rarely", label: "Rarely (1-2x/month)" },
          { value: "sometimes", label: "Sometimes (weekly)" },
          { value: "often", label: "Often (2-3x/week)" },
          { value: "very-often", label: "Very often (daily)" },
        ]}
      />

      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Monthly clothing budget
        </label>
        <div className="flex gap-4 items-center">
          <Input
            type="number"
            placeholder="Min"
            value={budgetMin}
            onChange={(e) => setBudgetMin(Number(e.target.value))}
          />
          <span className="text-gray-400">to</span>
          <Input
            type="number"
            placeholder="Max"
            value={budgetMax}
            onChange={(e) => setBudgetMax(Number(e.target.value))}
          />
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button variant="outline" size="lg" onClick={prevStep}>
          Back
        </Button>
        <Button
          size="lg"
          className="flex-1"
          onClick={handleContinue}
          disabled={saving}
        >
          {saving ? "Saving..." : "Continue"}
        </Button>
      </div>
    </div>
  );
}
