"use client";

import { useState, useEffect } from "react";
import { Navigation } from "@/components/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { StarRating } from "@/components/ui/star-rating";
import { WeatherWidget } from "@/components/weather-widget";
import { useAppStore } from "@/lib/store";
import { getWeatherRecommendation } from "@/lib/weather";
import type { Outfit, OutfitRecommendation, WardrobeItem, Occasion } from "@/types";

const DEMO_USER_ID = "demo";

const occasions: { value: Occasion; label: string }[] = [
  { value: "work", label: "Work" },
  { value: "casual", label: "Casual" },
  { value: "formal", label: "Formal" },
  { value: "date", label: "Date Night" },
  { value: "active", label: "Active" },
  { value: "travel", label: "Travel" },
];

export default function OutfitsPage() {
  const { weather, location } = useAppStore();
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>([]);
  const [occasion, setOccasion] = useState<Occasion>("casual");
  const [generating, setGenerating] = useState(false);
  const [currentRecommendation, setCurrentRecommendation] = useState<{
    outfit: Outfit;
    recommendation: OutfitRecommendation;
  } | null>(null);
  const [ratingOutfitId, setRatingOutfitId] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    Promise.all([
      fetch(`/api/outfits?userId=${DEMO_USER_ID}`).then((r) => r.json()),
      fetch(`/api/wardrobe?userId=${DEMO_USER_ID}`).then((r) => r.json()),
    ]).then(([outfitsRes, wardrobeRes]) => {
      if (outfitsRes.success) setOutfits(outfitsRes.data);
      if (wardrobeRes.success) setWardrobe(wardrobeRes.data);
    }).catch(() => {});
  }, []);

  async function generateOutfit() {
    setGenerating(true);
    try {
      const res = await fetch("/api/outfits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: DEMO_USER_ID,
          occasion,
          location: location || "New York",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCurrentRecommendation({
          outfit: data.data.outfit,
          recommendation: data.data.recommendation,
        });
        setOutfits((prev) => [data.data.outfit, ...prev]);
      }
    } catch {
      // Handle error
    } finally {
      setGenerating(false);
    }
  }

  async function submitRating(outfitId: string) {
    try {
      await fetch("/api/outfits", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          outfitId,
          userId: DEMO_USER_ID,
          rating,
          feedback,
        }),
      });
      setOutfits((prev) =>
        prev.map((o) =>
          o.id === outfitId ? { ...o, rating, feedback, worn: true } : o
        )
      );
      setRatingOutfitId(null);
      setRating(0);
      setFeedback("");
    } catch {
      // Handle error
    }
  }

  function getItemName(itemId: string): string {
    const item = wardrobe.find((w) => w.id === itemId);
    return item?.name || "Unknown item";
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Navigation />

      <main className="flex-1 pb-20 md:pb-0">
        <div className="mx-auto max-w-4xl px-4 py-6 md:py-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Daily Outfits</h1>
              <p className="text-gray-500 mt-1">AI-powered outfit recommendations</p>
            </div>
            <WeatherWidget />
          </div>

          {/* Generator */}
          <Card className="mb-8">
            <CardContent className="py-6">
              <div className="flex flex-col md:flex-row md:items-end gap-4">
                <div className="flex-1">
                  <h2 className="text-lg font-semibold text-gray-900 mb-1">
                    Generate Today&apos;s Outfit
                  </h2>
                  {weather && (
                    <p className="text-sm text-gray-500">
                      {getWeatherRecommendation(weather)}
                    </p>
                  )}
                </div>
                <div className="flex gap-3">
                  <Select
                    id="occasion"
                    options={occasions}
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value as Occasion)}
                  />
                  <Button
                    onClick={generateOutfit}
                    loading={generating}
                    disabled={wardrobe.length < 3}
                    size="lg"
                  >
                    Generate
                  </Button>
                </div>
              </div>
              {wardrobe.length < 3 && (
                <p className="text-xs text-amber-600 mt-2">
                  Add at least 3 wardrobe items to generate outfits.{" "}
                  <a href="/wardrobe" className="underline">Go to wardrobe</a>
                </p>
              )}
            </CardContent>
          </Card>

          {/* Current recommendation */}
          {currentRecommendation && (
            <Card className="mb-8 border-violet-200 bg-violet-50/30">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-violet-900">
                    Today&apos;s Recommendation
                  </h2>
                  <Badge variant="info">{currentRecommendation.outfit.occasion}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Outfit items */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {currentRecommendation.recommendation.items.map((item, i) => (
                      <div
                        key={i}
                        className="rounded-lg bg-white border border-violet-100 p-3"
                      >
                        <Badge variant="info" className="mb-2">{item.role}</Badge>
                        <p className="text-sm font-medium text-gray-900">
                          {getItemName(item.wardrobeItemId)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Reasoning */}
                  <div className="rounded-lg bg-white p-4 border border-violet-100">
                    <p className="text-sm font-medium text-violet-900 mb-1">Why this works</p>
                    <p className="text-sm text-gray-600">
                      {currentRecommendation.recommendation.reasoning}
                    </p>
                  </div>

                  {/* Style notes */}
                  <div className="rounded-lg bg-white p-4 border border-violet-100">
                    <p className="text-sm font-medium text-violet-900 mb-1">Style tip</p>
                    <p className="text-sm text-gray-600">
                      {currentRecommendation.recommendation.styleNotes}
                    </p>
                  </div>

                  {/* Weather */}
                  <p className="text-xs text-violet-600">
                    {currentRecommendation.recommendation.weatherSuitability}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Outfit history */}
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Outfit History</h2>
          {outfits.length > 0 ? (
            <div className="space-y-4">
              {outfits.map((outfit) => (
                <Card key={outfit.id}>
                  <CardContent className="py-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Badge>{outfit.occasion}</Badge>
                          <span className="text-xs text-gray-400">{outfit.date}</span>
                          <span className="text-xs text-gray-400">
                            {outfit.weather.temperature}°F {outfit.weather.condition}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">
                          {outfit.items.length} pieces
                          {outfit.items.map((item, i) => (
                            <span key={i}>
                              {i === 0 ? ": " : ", "}
                              {getItemName(item.wardrobeItemId)}
                            </span>
                          ))}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {outfit.rating ? (
                          <StarRating value={outfit.rating} readonly size="sm" />
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setRatingOutfitId(outfit.id)}
                          >
                            Rate
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Rating form */}
                    {ratingOutfitId === outfit.id && (
                      <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-gray-600">Rating:</span>
                          <StarRating value={rating} onChange={setRating} />
                        </div>
                        <input
                          type="text"
                          placeholder="Any feedback? (optional)"
                          value={feedback}
                          onChange={(e) => setFeedback(e.target.value)}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => submitRating(outfit.id)}
                            disabled={rating === 0}
                          >
                            Submit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setRatingOutfitId(null);
                              setRating(0);
                              setFeedback("");
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">✨</div>
              <h3 className="text-lg font-semibold text-gray-900">No outfits yet</h3>
              <p className="text-gray-500 mt-1">Generate your first outfit above</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
