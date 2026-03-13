import OpenAI from "openai";
import type { PhotoAnalysisResult, StyleProfile, GapAnalysis } from "@/types/api";
import type { OutfitRecommendation, WeatherData } from "@/types/outfit";
import type { WardrobeItem } from "@/types/wardrobe";
import type { UserProfile } from "@/types/user";
import { ExternalServiceError } from "./errors";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Cache for photo analysis results (permanent - body type doesn't change)
const photoAnalysisCache = new Map<string, PhotoAnalysisResult>();

export async function analyzePhoto(
  imageUrl: string,
  userId: string
): Promise<PhotoAnalysisResult> {
  const cached = photoAnalysisCache.get(userId);
  if (cached) return cached;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      temperature: 0.3,
      max_tokens: 1000,
      messages: [
        {
          role: "system",
          content: `You are an expert personal stylist and image analyst. Analyze the provided photo to determine body type, skin tone, and provide personalized style recommendations.

Be encouraging, professional, and inclusive. Focus on what flatters the individual, not on changing them. Use body-positive language throughout.

IMPORTANT: Never make negative comments about the person's appearance. Focus on highlighting their best features and suggesting styles that complement their natural attributes.`,
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analyze this photo and provide:

1. BODY TYPE: Classify as one of: rectangle, hourglass, pear, apple, inverted_triangle
2. SKIN TONE: undertone (warm/cool/neutral), color season (spring/summer/autumn/winter), best colors, colors to minimize
3. STYLE RECOMMENDATIONS: silhouettes, patterns, highlights, accessories

Respond in JSON format only:
{
  "bodyType": { "classification": "string", "description": "string", "confidence": number },
  "skinTone": { "undertone": "string", "season": "string", "bestColors": ["string"], "avoidColors": ["string"] },
  "recommendations": { "silhouettes": ["string"], "patterns": ["string"], "highlights": ["string"], "accessories": ["string"] }
}`,
            },
            {
              type: "image_url",
              image_url: { url: imageUrl },
            },
          ],
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("No response from OpenAI");

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Could not parse JSON from response");

    const result: PhotoAnalysisResult = JSON.parse(jsonMatch[0]);
    photoAnalysisCache.set(userId, result);
    return result;
  } catch (error) {
    throw new ExternalServiceError(
      "OpenAI",
      error instanceof Error ? error : undefined
    );
  }
}

export async function identifyStyleArchetype(
  user: UserProfile,
  wardrobe: WardrobeItem[]
): Promise<StyleProfile> {
  const wardrobeSummary = wardrobe
    .map((item) => `${item.category}: ${item.name} (${item.color}, ${item.occasion.join("/")})`)
    .join("\n");

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      temperature: 0.4,
      max_tokens: 1500,
      messages: [
        {
          role: "system",
          content: `You are a personal style consultant who specializes in identifying style archetypes.

The six archetypes are:
1. Classic - Timeless, polished, structured silhouettes
2. Romantic - Soft, feminine/gentle, flowing fabrics
3. Dramatic - Bold, angular, statement pieces
4. Natural - Relaxed, organic, earthy tones
5. Creative - Eclectic, mixed patterns, unique combinations
6. Minimalist - Clean lines, neutral palette, quality over quantity

Most people are a primary archetype with a secondary influence. Identify both.`,
        },
        {
          role: "user",
          content: `Based on the following data, identify this person's style archetype:

USER PROFILE:
- Occupation: ${user.occupation}
- Age: ${user.ageRange}
- Budget: $${user.budget.min}-${user.budget.max}/month
- Body Type: ${user.bodyType}
- Color Season: ${user.colorSeason}

WARDROBE (${wardrobe.length} items):
${wardrobeSummary}

Respond in JSON format only:
{
  "primaryArchetype": { "name": "string", "confidence": number, "description": "string" },
  "secondaryArchetype": { "name": "string", "confidence": number, "influence": "string" },
  "styleProfile": { "summary": "string", "strengths": ["string"], "growthAreas": ["string"], "signatureLook": "string" },
  "colorPalette": { "primary": ["string"], "accent": ["string"], "neutral": ["string"] }
}`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("No response from OpenAI");

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Could not parse JSON from response");

    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    throw new ExternalServiceError(
      "OpenAI",
      error instanceof Error ? error : undefined
    );
  }
}

export async function analyzeWardrobeGaps(
  user: UserProfile,
  wardrobe: WardrobeItem[],
  archetype: string
): Promise<GapAnalysis> {
  const categorized = wardrobe.reduce(
    (acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      temperature: 0.3,
      max_tokens: 2000,
      messages: [
        {
          role: "system",
          content: `You are a wardrobe strategist. Analyze what someone owns against what their lifestyle requires, identifying strategic gaps.

Prioritize: 1) Versatility 2) Budget efficiency 3) Lifestyle fit 4) Existing wardrobe compatibility

Never recommend buying for the sake of buying. If the wardrobe is complete, say so.`,
        },
        {
          role: "user",
          content: `Analyze this wardrobe for gaps:

ARCHETYPE: ${archetype}
LIFESTYLE: ${user.occupation}, ${user.ageRange}
BUDGET: $${user.budget.min}-${user.budget.max}/month
WARDROBE SUMMARY: ${JSON.stringify(categorized)} (${wardrobe.length} total items)

Respond in JSON format only:
{
  "wardrobeHealth": { "score": number, "summary": "string", "strengths": ["string"], "weaknesses": ["string"] },
  "gaps": [{ "item": "string", "category": "string", "reason": "string", "outfitCombinations": number, "estimatedCost": { "min": number, "max": number }, "priority": "essential|nice-to-have|aspirational", "suggestedSpecs": "string" }],
  "shoppingPlan": { "immediate": ["string"], "shortTerm": ["string"], "longTerm": ["string"], "totalEstimate": { "min": number, "max": number } },
  "doNotBuy": ["string"]
}`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("No response from OpenAI");

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Could not parse JSON from response");

    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    throw new ExternalServiceError(
      "OpenAI",
      error instanceof Error ? error : undefined
    );
  }
}

export async function generateDailyOutfit(
  user: UserProfile,
  wardrobe: WardrobeItem[],
  weather: WeatherData,
  recentOutfits: OutfitRecommendation[],
  occasion: string
): Promise<OutfitRecommendation> {
  const availableItems = wardrobe
    .map((item) => `[${item.id}] ${item.category}: ${item.name} (${item.color})`)
    .join("\n");

  const recentSummary = recentOutfits
    .map((o) => `${o.outfit.top.name} + ${o.outfit.bottom.name}`)
    .join("; ");

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      temperature: 0.6,
      max_tokens: 800,
      messages: [
        {
          role: "system",
          content: `You are a daily outfit stylist. Create practical, stylish outfits from a person's existing wardrobe.

Rules:
1. ONLY suggest items from the provided wardrobe list
2. Never repeat an exact outfit within 7 days
3. Avoid repeating the same item within 3 days
4. Weather-appropriate is non-negotiable
5. Include a brief "why this works" explanation`,
        },
        {
          role: "user",
          content: `Create today's outfit:

STYLE: ${user.styleArchetype}
WEATHER: ${weather.temperature.high}°F high / ${weather.temperature.low}°F low, ${weather.condition}, ${weather.precipitation}% rain
OCCASION: ${occasion}

WARDROBE:
${availableItems}

RECENTLY WORN: ${recentSummary || "None"}

Respond in JSON format only:
{
  "outfit": { "top": { "itemId": "string", "name": "string" }, "bottom": { "itemId": "string", "name": "string" }, "shoes": { "itemId": "string", "name": "string" }, "outerwear": { "itemId": "string", "name": "string" } | null, "accessories": [{ "itemId": "string", "name": "string" }] },
  "styling": { "whyItWorks": "string", "stylingTips": ["string"], "weatherNote": "string" },
  "alternative": { "swap": "string", "with": { "itemId": "string", "name": "string" }, "reason": "string" },
  "mood": "string"
}`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("No response from OpenAI");

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Could not parse JSON from response");

    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    throw new ExternalServiceError(
      "OpenAI",
      error instanceof Error ? error : undefined
    );
  }
}
