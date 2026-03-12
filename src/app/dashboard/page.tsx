"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WeatherWidget } from "@/components/weather-widget";
import { Navigation } from "@/components/navigation";
import { STYLE_ARCHETYPES } from "@/types";
import type { UserProfile, Outfit, WardrobeItem, StyleAnalysisResult, GapAnalysisResult } from "@/types";

// Demo user ID - in production this comes from auth session
const DEMO_USER_ID = "demo";

export default function DashboardPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>([]);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [styleAnalysis, setStyleAnalysis] = useState<StyleAnalysisResult | null>(null);
  const [gapAnalysis, setGapAnalysis] = useState<GapAnalysisResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    // Load user data
    Promise.all([
      fetch(`/api/profile?userId=${DEMO_USER_ID}`).then((r) => r.json()),
      fetch(`/api/wardrobe?userId=${DEMO_USER_ID}`).then((r) => r.json()),
      fetch(`/api/outfits?userId=${DEMO_USER_ID}&limit=5`).then((r) => r.json()),
    ]).then(([profileRes, wardrobeRes, outfitsRes]) => {
      if (profileRes.success) setUser(profileRes.data);
      if (wardrobeRes.success) setWardrobe(wardrobeRes.data);
      if (outfitsRes.success) setOutfits(outfitsRes.data);
    }).catch(() => {
      // Set demo mode
    });
  }, []);

  async function runStyleAnalysis() {
    setAnalyzing(true);
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: DEMO_USER_ID }),
      });
      const data = await res.json();
      if (data.success) {
        setStyleAnalysis(data.data.styleAnalysis);
        setGapAnalysis(data.data.gapAnalysis);
      }
    } catch {
      // Handle error
    } finally {
      setAnalyzing(false);
    }
  }

  const archetype = user?.styleArchetype
    ? STYLE_ARCHETYPES[user.styleArchetype]
    : null;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Navigation />

      <main className="flex-1 pb-20 md:pb-0">
        <div className="mx-auto max-w-4xl px-4 py-6 md:py-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {user ? `Hey, ${user.name}` : "Dashboard"}
              </h1>
              <p className="text-gray-500 mt-1">
                Your personal style command center
              </p>
            </div>
            <WeatherWidget />
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="py-4 text-center">
                <div className="text-2xl font-bold text-violet-600">{wardrobe.length}</div>
                <div className="text-xs text-gray-500 mt-1">Wardrobe Items</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="py-4 text-center">
                <div className="text-2xl font-bold text-violet-600">{outfits.length}</div>
                <div className="text-xs text-gray-500 mt-1">Outfits Generated</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="py-4 text-center">
                <div className="text-2xl font-bold text-violet-600">
                  {outfits.filter((o) => o.rating && o.rating >= 4).length}
                </div>
                <div className="text-xs text-gray-500 mt-1">Loved Outfits</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="py-4 text-center">
                <div className="text-2xl font-bold text-violet-600">
                  {archetype?.name || "TBD"}
                </div>
                <div className="text-xs text-gray-500 mt-1">Style Archetype</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Style Profile */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">Style Profile</h2>
                  {archetype && <Badge variant="info">{archetype.name}</Badge>}
                </div>
              </CardHeader>
              <CardContent>
                {archetype ? (
                  <div className="space-y-4">
                    <p className="text-sm text-gray-600">{archetype.description}</p>
                    <div>
                      <p className="text-xs font-medium text-gray-500 mb-2">Your Colors</p>
                      <div className="flex gap-2 flex-wrap">
                        {archetype.colors.map((color) => (
                          <Badge key={color}>{color}</Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 mb-2">Style Keywords</p>
                      <div className="flex gap-2 flex-wrap">
                        {archetype.keywords.map((kw) => (
                          <Badge key={kw} variant="info">{kw}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-gray-500 mb-3">
                      Add wardrobe items to discover your style archetype
                    </p>
                    <Button
                      onClick={runStyleAnalysis}
                      loading={analyzing}
                      disabled={wardrobe.length < 3}
                    >
                      Analyze My Style
                    </Button>
                    {wardrobe.length < 3 && (
                      <p className="text-xs text-gray-400 mt-2">
                        Add at least 3 items first
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Gap Analysis */}
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold text-gray-900">Wardrobe Gaps</h2>
              </CardHeader>
              <CardContent>
                {gapAnalysis ? (
                  <div className="space-y-3">
                    {gapAnalysis.missingEssentials.slice(0, 5).map((gap, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 rounded-lg bg-gray-50 p-3"
                      >
                        <Badge
                          variant={
                            gap.priority === "essential"
                              ? "danger"
                              : gap.priority === "recommended"
                              ? "warning"
                              : "default"
                          }
                        >
                          {gap.priority}
                        </Badge>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900">{gap.item}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{gap.reason}</p>
                        </div>
                        <span className="text-sm font-medium text-gray-600">
                          ~${gap.estimatedCost}
                        </span>
                      </div>
                    ))}
                    <p className="text-xs text-gray-500 text-right">
                      Total estimated: ${gapAnalysis.totalBudgetNeeded}
                    </p>
                  </div>
                ) : (
                  <div className="text-center py-8 text-sm text-gray-500">
                    {styleAnalysis
                      ? "Run style analysis to see gap recommendations"
                      : "Complete your style profile to see wardrobe gaps"}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Outfits */}
            <Card className="md:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">Recent Outfits</h2>
                  <a href="/outfits" className="text-sm text-violet-600 hover:text-violet-700 font-medium">
                    View all
                  </a>
                </div>
              </CardHeader>
              <CardContent>
                {outfits.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {outfits.slice(0, 3).map((outfit) => (
                      <div
                        key={outfit.id}
                        className="rounded-lg border border-gray-100 p-4"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <Badge>{outfit.occasion}</Badge>
                          {outfit.rating && (
                            <span className="text-sm text-yellow-500">
                              {"★".repeat(outfit.rating)}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">
                          {outfit.items.length} pieces &middot; {outfit.date}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {outfit.weather.temperature}°F, {outfit.weather.condition}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-sm text-gray-500 mb-3">
                      No outfits generated yet
                    </p>
                    <a href="/outfits">
                      <Button>Generate Your First Outfit</Button>
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
