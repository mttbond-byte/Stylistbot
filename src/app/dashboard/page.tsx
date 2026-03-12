"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { OutfitRecommendation } from "@/types/outfit";
import type { WeatherData } from "@/types/outfit";

export default function DashboardPage() {
  const [outfit, setOutfit] = useState<OutfitRecommendation | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [rating, setRating] = useState<number | null>(null);

  // TODO: Get userId from session/auth
  const userId = typeof window !== "undefined"
    ? localStorage.getItem("stylistbot_userId")
    : null;

  const fetchOutfit = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/users/${userId}/outfit/today`);
      const data = await res.json();
      if (data.success && data.data.outfit) {
        setOutfit(data.data.outfit);
        setWeather(data.data.weather);
      }
    } catch (error) {
      console.error("Failed to fetch outfit:", error);
    } finally {
      setLoading(false);
    }
  };

  const submitRating = async (stars: number) => {
    setRating(stars);
    // TODO: Submit to API when outfit tracking is complete
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Today&apos;s Outfit
        </h1>
        <p className="mt-1 text-gray-500">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {/* Weather card */}
      {weather && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4">
          <div className="text-3xl">
            {weather.condition === "sunny" && "Sun"}
            {weather.condition === "cloudy" && "Cloud"}
            {weather.condition === "rainy" && "Rain"}
            {weather.condition === "snowy" && "Snow"}
            {!["sunny", "cloudy", "rainy", "snowy"].includes(weather.condition) && "Weather"}
          </div>
          <div>
            <div className="text-lg font-semibold text-gray-900">
              {weather.temperature.high}F / {weather.temperature.low}F
            </div>
            <div className="text-sm text-gray-500 capitalize">
              {weather.condition} - {weather.humidity}% humidity
            </div>
          </div>
        </div>
      )}

      {/* Outfit recommendation */}
      {outfit ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              {outfit.mood}
            </h2>
          </div>

          {/* Outfit items */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Top", item: outfit.outfit.top },
              { label: "Bottom", item: outfit.outfit.bottom },
              { label: "Shoes", item: outfit.outfit.shoes },
              ...(outfit.outfit.outerwear
                ? [{ label: "Outerwear", item: outfit.outfit.outerwear }]
                : []),
            ].map(({ label, item }) => (
              <div
                key={label}
                className="bg-gray-50 rounded-xl p-4 text-center"
              >
                <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">
                  {label}
                </div>
                <div className="text-sm font-medium text-gray-900">
                  {item.name}
                </div>
              </div>
            ))}
          </div>

          {/* Accessories */}
          {outfit.outfit.accessories.length > 0 && (
            <div>
              <div className="text-xs text-gray-400 uppercase tracking-wider mb-2">
                Accessories
              </div>
              <div className="flex gap-2 flex-wrap">
                {outfit.outfit.accessories.map((acc) => (
                  <span
                    key={acc.itemId}
                    className="px-3 py-1 bg-gray-50 rounded-full text-sm text-gray-700"
                  >
                    {acc.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Styling notes */}
          <div className="bg-brand-50 rounded-xl p-4 space-y-2">
            <p className="text-sm text-gray-700">
              {outfit.styling.whyItWorks}
            </p>
            <p className="text-xs text-gray-500">
              {outfit.styling.weatherNote}
            </p>
          </div>

          {/* Alternative */}
          <div className="text-sm text-gray-500">
            <span className="font-medium">Quick swap:</span> Try{" "}
            {outfit.alternative.with.name} instead of {outfit.alternative.swap}{" "}
            — {outfit.alternative.reason}
          </div>

          {/* Rating */}
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">Rate this outfit:</span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => submitRating(star)}
                  className={`w-8 h-8 rounded-full text-sm ${
                    rating && star <= rating
                      ? "bg-brand-600 text-white"
                      : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                  } transition-colors`}
                  aria-label={`Rate ${star} stars`}
                >
                  {star}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Ready for your outfit?
          </h2>
          <p className="text-gray-500 mb-6">
            Get a personalized outfit recommendation based on today&apos;s
            weather and your style profile.
          </p>
          <Button size="lg" onClick={fetchOutfit} disabled={loading || !userId}>
            {loading
              ? "Creating your outfit..."
              : !userId
                ? "Complete onboarding first"
                : "Get Today's Outfit"}
          </Button>
        </div>
      )}
    </div>
  );
}
