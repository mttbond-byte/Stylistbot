"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { StyleProfile, GapAnalysis } from "@/types/api";

export default function ProfilePage() {
  const [profile, setProfile] = useState<StyleProfile | null>(null);
  const [gaps, setGaps] = useState<GapAnalysis | null>(null);
  const [loading, setLoading] = useState(false);

  const userId =
    typeof window !== "undefined"
      ? localStorage.getItem("stylistbot_userId")
      : null;

  const generateProfile = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/users/${userId}/style-profile/generate`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        setProfile(data.data.styleProfile);
        setGaps(data.data.gapAnalysis);
      }
    } catch (error) {
      console.error("Failed to generate profile:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Style Profile</h1>
        <p className="mt-1 text-gray-500">
          Your personalized style analysis and wardrobe recommendations
        </p>
      </div>

      {profile ? (
        <>
          {/* Archetype */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Your Style: {profile.primaryArchetype.name}
            </h2>
            <p className="text-gray-600">
              {profile.primaryArchetype.description}
            </p>
            <div className="text-sm text-gray-500">
              Secondary influence:{" "}
              <span className="font-medium text-gray-700">
                {profile.secondaryArchetype.name}
              </span>{" "}
              — {profile.secondaryArchetype.influence}
            </div>

            {/* Color Palette */}
            <div className="pt-4 border-t border-gray-100">
              <h3 className="text-sm font-medium text-gray-700 mb-3">
                Your Color Palette
              </h3>
              <div className="space-y-2">
                {["primary", "accent", "neutral"].map((type) => (
                  <div key={type} className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 w-16 capitalize">
                      {type}
                    </span>
                    <div className="flex gap-1">
                      {profile.colorPalette[type as keyof typeof profile.colorPalette].map(
                        (color) => (
                          <span
                            key={color}
                            className="px-2 py-1 bg-gray-50 rounded text-xs text-gray-700"
                          >
                            {color}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Strengths */}
            <div className="pt-4 border-t border-gray-100">
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                Style Strengths
              </h3>
              <ul className="space-y-1">
                {profile.styleProfile.strengths.map((s) => (
                  <li key={s} className="text-sm text-gray-600">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Gap Analysis */}
          {gaps && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">
                  Wardrobe Health
                </h2>
                <div className="text-2xl font-bold text-brand-600">
                  {gaps.wardrobeHealth.score}/100
                </div>
              </div>
              <p className="text-gray-600">{gaps.wardrobeHealth.summary}</p>

              {gaps.gaps.length > 0 && (
                <div className="pt-4 border-t border-gray-100">
                  <h3 className="text-sm font-medium text-gray-700 mb-3">
                    Recommended Additions
                  </h3>
                  <div className="space-y-3">
                    {gaps.gaps.map((gap) => (
                      <div
                        key={gap.item}
                        className="flex items-start justify-between p-3 bg-gray-50 rounded-xl"
                      >
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {gap.item}
                          </div>
                          <div className="text-xs text-gray-500">
                            {gap.reason}
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            +{gap.outfitCombinations} outfit combinations
                          </div>
                        </div>
                        <div className="text-right">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${
                              gap.priority === "essential"
                                ? "bg-red-100 text-red-700"
                                : gap.priority === "nice-to-have"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {gap.priority}
                          </span>
                          <div className="text-xs text-gray-400 mt-1">
                            ${gap.estimatedCost.min}-${gap.estimatedCost.max}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Discover Your Style Archetype
          </h2>
          <p className="text-gray-500 mb-6">
            Our AI will analyze your wardrobe and preferences to identify your
            unique style archetype and provide personalized recommendations.
          </p>
          <Button size="lg" onClick={generateProfile} disabled={loading || !userId}>
            {loading
              ? "Analyzing your style..."
              : !userId
                ? "Complete onboarding first"
                : "Generate Style Profile"}
          </Button>
        </div>
      )}
    </div>
  );
}
