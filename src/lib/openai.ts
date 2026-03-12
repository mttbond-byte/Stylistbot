import OpenAI from "openai";
import type {
  PhotoAnalysisResult,
  StyleAnalysisResult,
  GapAnalysisResult,
  OutfitRecommendation,
  WardrobeItem,
  WeatherData,
  UserProfile,
  Occasion,
} from "@/types";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ============================================================
// 1. Photo Analysis (GPT-4 Vision)
// ============================================================

export async function analyzePhoto(
  imageBase64: string,
  gender: string
): Promise<PhotoAnalysisResult> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: `You are an expert personal stylist and image analyst. Analyze the provided photo to determine body type, skin tone, and provide personalized color and style recommendations.

You must respond in valid JSON with this exact structure:
{
  "bodyType": "hourglass" | "pear" | "apple" | "rectangle" | "inverted-triangle",
  "skinTone": "warm" | "cool" | "neutral",
  "colorRecommendations": ["color1", "color2", ...],
  "styleNotes": ["note1", "note2", ...],
  "confidence": 0.0-1.0
}

Guidelines:
- Be respectful and body-positive in all assessments
- Focus on enhancing natural features, not "fixing" anything
- Provide actionable color recommendations (specific shades, not just "blue")
- Consider the person's ${gender} presentation for style notes
- If the photo quality is low or unclear, note reduced confidence`,
      },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "Please analyze this photo and provide body type, skin tone, and style recommendations.",
          },
          {
            type: "image_url",
            image_url: {
              url: `data:image/jpeg;base64,${imageBase64}`,
              detail: "high",
            },
          },
        ],
      },
    ],
    max_tokens: 800,
    temperature: 0.3,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0].message.content;
  if (!content) throw new Error("No response from photo analysis");

  return JSON.parse(content) as PhotoAnalysisResult;
}

// ============================================================
// 2. Style Archetype Identification
// ============================================================

export async function identifyStyleArchetype(
  wardrobe: WardrobeItem[],
  profile: UserProfile
): Promise<StyleAnalysisResult> {
  const wardrobeSummary = wardrobe.map((item) => ({
    name: item.name,
    category: item.category,
    color: item.color,
    brand: item.brand,
    occasions: item.occasions,
    favorite: item.favorite,
  }));

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: `You are an expert personal stylist specializing in style archetype analysis.

The 6 style archetypes are:
- classic: Timeless, polished, tailored pieces, neutral palettes
- romantic: Soft, feminine, flowing fabrics, delicate details
- dramatic: Bold, striking, strong silhouettes, rich colors
- natural: Relaxed, earthy, organic textures, casual comfort
- creative: Eclectic, artistic, pattern mixing, unexpected combinations
- minimalist: Clean, simple, intentional, monochrome, quality basics

Analyze the wardrobe and user profile to identify their primary (and optional secondary) style archetype.

Respond in valid JSON:
{
  "primaryArchetype": "classic" | "romantic" | "dramatic" | "natural" | "creative" | "minimalist",
  "secondaryArchetype": null | "classic" | "romantic" | "dramatic" | "natural" | "creative" | "minimalist",
  "confidence": 0.0-1.0,
  "reasoning": "Explanation of why this archetype fits",
  "recommendations": ["recommendation1", "recommendation2", ...]
}`,
      },
      {
        role: "user",
        content: `User Profile:
- Name: ${profile.name}
- Gender: ${profile.gender}
- Age: ${profile.age}
- Lifestyle: ${profile.lifestyle.join(", ")}
- Color Preferences: ${profile.colorPreferences.join(", ")}

Wardrobe (${wardrobe.length} items):
${JSON.stringify(wardrobeSummary, null, 2)}

Please identify their style archetype.`,
      },
    ],
    max_tokens: 600,
    temperature: 0.4,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0].message.content;
  if (!content) throw new Error("No response from style analysis");

  return JSON.parse(content) as StyleAnalysisResult;
}

// ============================================================
// 3. Wardrobe Gap Analysis
// ============================================================

export async function analyzeWardrobeGaps(
  wardrobe: WardrobeItem[],
  profile: UserProfile
): Promise<GapAnalysisResult> {
  const wardrobeSummary = wardrobe.map((item) => ({
    name: item.name,
    category: item.category,
    color: item.color,
    occasions: item.occasions,
    seasons: item.seasons,
  }));

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: `You are an expert personal stylist specializing in wardrobe optimization.

Analyze the user's wardrobe to identify missing essential pieces. Consider:
- Their lifestyle needs (work, casual, formal events)
- Seasonal gaps
- Color palette gaps
- Versatility (pieces that work with multiple outfits)
- Budget constraints

Respond in valid JSON:
{
  "missingEssentials": [
    {
      "item": "Item description",
      "category": "tops" | "bottoms" | "dresses" | "outerwear" | "shoes" | "accessories" | "activewear" | "formal",
      "reason": "Why this is needed",
      "priority": "essential" | "recommended" | "nice-to-have",
      "estimatedCost": number
    }
  ],
  "totalBudgetNeeded": number,
  "priority": "high" | "medium" | "low"
}`,
      },
      {
        role: "user",
        content: `User Profile:
- Style: ${profile.styleArchetype || "not yet determined"}
- Lifestyle: ${profile.lifestyle.join(", ")}
- Budget: $${profile.budget.min}-$${profile.budget.max}/month
- Gender: ${profile.gender}
- Age: ${profile.age}

Current Wardrobe (${wardrobe.length} items):
${JSON.stringify(wardrobeSummary, null, 2)}

Identify missing essentials and gaps.`,
      },
    ],
    max_tokens: 1000,
    temperature: 0.4,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0].message.content;
  if (!content) throw new Error("No response from gap analysis");

  return JSON.parse(content) as GapAnalysisResult;
}

// ============================================================
// 4. Daily Outfit Generation
// ============================================================

export async function generateOutfit(
  wardrobe: WardrobeItem[],
  profile: UserProfile,
  weather: WeatherData,
  occasion: Occasion,
  recentlyWornIds: string[]
): Promise<OutfitRecommendation> {
  const availableItems = wardrobe.filter(
    (item) => !recentlyWornIds.includes(item.id)
  );

  const itemMap = availableItems.map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category,
    color: item.color,
    seasons: item.seasons,
    occasions: item.occasions,
  }));

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: `You are an expert personal stylist creating daily outfit recommendations.

Rules:
- Only use items from the provided wardrobe (reference by ID)
- Consider weather conditions for appropriate layering
- Match the requested occasion
- Respect the user's style archetype
- Avoid recently worn items (already filtered out)
- Create cohesive color combinations
- Provide 1 primary outfit and up to 2 alternatives

Respond in valid JSON:
{
  "items": [
    { "wardrobeItemId": "item-id", "role": "top" | "bottom" | "layer" | "shoes" | "accessory" | "dress" }
  ],
  "reasoning": "Why this outfit works",
  "styleNotes": "Tips for wearing this outfit",
  "weatherSuitability": "How this outfit handles today's weather",
  "alternativeOptions": [
    [{ "wardrobeItemId": "item-id", "role": "..." }]
  ]
}`,
      },
      {
        role: "user",
        content: `Create an outfit for today.

User: ${profile.name}, ${profile.gender}, style: ${profile.styleArchetype || "classic"}
Occasion: ${occasion}
Weather: ${weather.temperature}°F, ${weather.condition}, feels like ${weather.feelsLike}°F, humidity ${weather.humidity}%, wind ${weather.windSpeed}mph

Available wardrobe items:
${JSON.stringify(itemMap, null, 2)}`,
      },
    ],
    max_tokens: 800,
    temperature: 0.6,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0].message.content;
  if (!content) throw new Error("No response from outfit generation");

  return JSON.parse(content) as OutfitRecommendation;
}
