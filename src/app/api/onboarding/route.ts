import { NextRequest, NextResponse } from "next/server";
import { createUser, getUserByEmail, updateUser } from "@/lib/notion";
import { triggerZapierWebhook, ZapierEvents } from "@/lib/zapier";
import type { OnboardingData } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const data: OnboardingData = await request.json();

    // Check if user exists
    let user = data.email ? await getUserByEmail(data.email) : null;

    const userData = {
      name: data.name,
      email: data.email,
      gender: data.gender,
      age: data.age,
      height: data.height,
      weight: data.weight,
      lifestyle: data.lifestyle,
      budget: data.budget,
      colorPreferences: data.colorPreferences,
      bodyType: data.photoAnalysis?.bodyType || null,
      skinTone: data.photoAnalysis?.skinTone || null,
      onboardingComplete: true,
    };

    if (user) {
      user = await updateUser(user.id, userData);
    } else {
      user = await createUser(userData);
    }

    // Trigger Zapier webhook
    await triggerZapierWebhook(ZapierEvents.USER_ONBOARDED, user.id, {
      name: user.name,
      email: user.email,
      styleProfile: {
        bodyType: user.bodyType,
        skinTone: user.skinTone,
        lifestyle: user.lifestyle,
      },
    });

    return NextResponse.json({ success: true, data: { userId: user.id } });
  } catch (error) {
    console.error("Onboarding error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to complete onboarding" },
      { status: 500 }
    );
  }
}
