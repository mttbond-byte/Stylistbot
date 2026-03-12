import { NextRequest, NextResponse } from "next/server";
import { analyzePhoto } from "@/lib/openai";

export async function POST(request: NextRequest) {
  try {
    const { image, gender } = await request.json();

    if (!image) {
      return NextResponse.json(
        { success: false, error: "No image provided" },
        { status: 400 }
      );
    }

    const result = await analyzePhoto(image, gender || "female");

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("Photo analysis error:", error);
    return NextResponse.json(
      { success: false, error: "Photo analysis failed" },
      { status: 500 }
    );
  }
}
