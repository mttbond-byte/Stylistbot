import { NextRequest, NextResponse } from "next/server";
import {
  getUser,
  getWardrobe,
  getOutfits,
  saveOutfit,
  getRecentlyWornItems,
  updateOutfitRating,
} from "@/lib/notion";
import { generateOutfit } from "@/lib/openai";
import { getWeather } from "@/lib/weather";
import { triggerZapierWebhook, ZapierEvents } from "@/lib/zapier";
import type { Occasion } from "@/types";

// Get outfit history
export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get("userId");
    const limit = parseInt(request.nextUrl.searchParams.get("limit") || "30");

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "userId required" },
        { status: 400 }
      );
    }

    const outfits = await getOutfits(userId, limit);
    return NextResponse.json({ success: true, data: outfits });
  } catch (error) {
    console.error("Outfit fetch error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch outfits" },
      { status: 500 }
    );
  }
}

// Generate new outfit
export async function POST(request: NextRequest) {
  try {
    const { userId, occasion, location } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "userId required" },
        { status: 400 }
      );
    }

    const [user, wardrobe, weather, recentlyWorn] = await Promise.all([
      getUser(userId),
      getWardrobe(userId),
      getWeather(location || "New York"),
      getRecentlyWornItems(userId),
    ]);

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    if (wardrobe.length < 3) {
      return NextResponse.json(
        { success: false, error: "Add at least 3 wardrobe items to generate outfits" },
        { status: 400 }
      );
    }

    const recommendation = await generateOutfit(
      wardrobe,
      user,
      weather,
      (occasion as Occasion) || "casual",
      recentlyWorn
    );

    // Save the generated outfit
    const outfit = await saveOutfit({
      userId,
      date: new Date().toISOString().split("T")[0],
      occasion: occasion || "casual",
      items: recommendation.items,
      weather,
      rating: null,
      feedback: null,
      worn: false,
      generatedBy: "ai",
    });

    await triggerZapierWebhook(ZapierEvents.OUTFIT_GENERATED, userId, {
      outfitId: outfit.id,
      occasion,
      itemCount: recommendation.items.length,
    });

    return NextResponse.json({
      success: true,
      data: {
        outfit,
        recommendation,
        weather,
      },
    });
  } catch (error) {
    console.error("Outfit generation error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate outfit" },
      { status: 500 }
    );
  }
}

// Rate an outfit
export async function PATCH(request: NextRequest) {
  try {
    const { outfitId, userId, rating, feedback } = await request.json();

    if (!outfitId || !rating) {
      return NextResponse.json(
        { success: false, error: "outfitId and rating required" },
        { status: 400 }
      );
    }

    await updateOutfitRating(outfitId, rating, feedback || "");

    await triggerZapierWebhook(ZapierEvents.OUTFIT_RATED, userId, {
      outfitId,
      rating,
      feedback,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Outfit rating error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to rate outfit" },
      { status: 500 }
    );
  }
}
