import { NextRequest, NextResponse } from "next/server";
import { getUser, updateUser, getWardrobe } from "@/lib/notion";
import { identifyStyleArchetype, analyzeWardrobeGaps } from "@/lib/openai";
import { triggerZapierWebhook, ZapierEvents } from "@/lib/zapier";

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get("userId");
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "userId required" },
        { status: 400 }
      );
    }

    const user = await getUser(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    console.error("Profile error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch profile" },
      { status: 500 }
    );
  }
}

// Analyze style archetype
export async function POST(request: NextRequest) {
  try {
    const { userId } = await request.json();

    const user = await getUser(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    const wardrobe = await getWardrobe(userId);

    // Get style archetype
    const styleAnalysis = await identifyStyleArchetype(wardrobe, user);

    // Update user profile
    await updateUser(userId, {
      styleArchetype: styleAnalysis.primaryArchetype,
    });

    // Get gap analysis
    const gapAnalysis = await analyzeWardrobeGaps(wardrobe, {
      ...user,
      styleArchetype: styleAnalysis.primaryArchetype,
    });

    // Trigger Zapier
    await triggerZapierWebhook(ZapierEvents.STYLE_PROFILE_CREATED, userId, {
      archetype: styleAnalysis.primaryArchetype,
      confidence: styleAnalysis.confidence,
      gapCount: gapAnalysis.missingEssentials.length,
    });

    return NextResponse.json({
      success: true,
      data: { styleAnalysis, gapAnalysis },
    });
  } catch (error) {
    console.error("Style analysis error:", error);
    return NextResponse.json(
      { success: false, error: "Style analysis failed" },
      { status: 500 }
    );
  }
}
