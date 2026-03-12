// ============================================================
// StylistBot Core Type Definitions
// ============================================================

// --- User & Profile ---

export type BodyType = "hourglass" | "pear" | "apple" | "rectangle" | "inverted-triangle";
export type SkinTone = "warm" | "cool" | "neutral";
export type Gender = "female" | "male" | "non-binary";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  gender: Gender;
  age: number;
  bodyType: BodyType | null;
  skinTone: SkinTone | null;
  height: string;
  weight: string;
  lifestyle: string[];
  budget: BudgetRange;
  colorPreferences: string[];
  photoUrl: string | null;
  styleArchetype: StyleArchetype | null;
  onboardingComplete: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetRange {
  min: number;
  max: number;
  currency: string;
}

// --- Style System ---

export type StyleArchetype =
  | "classic"
  | "romantic"
  | "dramatic"
  | "natural"
  | "creative"
  | "minimalist";

export const STYLE_ARCHETYPES: Record<StyleArchetype, StyleArchetypeInfo> = {
  classic: {
    name: "Classic",
    description: "Timeless, polished, and sophisticated. Think tailored blazers, clean lines, and neutral palettes.",
    keywords: ["tailored", "polished", "timeless", "structured"],
    colors: ["navy", "white", "camel", "black", "grey"],
  },
  romantic: {
    name: "Romantic",
    description: "Soft, feminine, and elegant. Flowing fabrics, florals, and delicate details.",
    keywords: ["soft", "feminine", "flowing", "delicate"],
    colors: ["blush", "lavender", "cream", "dusty rose", "soft blue"],
  },
  dramatic: {
    name: "Dramatic",
    description: "Bold, striking, and confident. Strong silhouettes, rich colors, and statement pieces.",
    keywords: ["bold", "striking", "structured", "statement"],
    colors: ["black", "red", "emerald", "royal blue", "gold"],
  },
  natural: {
    name: "Natural",
    description: "Relaxed, earthy, and comfortable. Organic textures, muted tones, and effortless layering.",
    keywords: ["relaxed", "earthy", "casual", "organic"],
    colors: ["olive", "tan", "rust", "sage", "denim blue"],
  },
  creative: {
    name: "Creative",
    description: "Expressive, eclectic, and unique. Pattern mixing, unexpected combos, and artistic flair.",
    keywords: ["eclectic", "artistic", "colorful", "unexpected"],
    colors: ["mustard", "teal", "coral", "purple", "burnt orange"],
  },
  minimalist: {
    name: "Minimalist",
    description: "Clean, simple, and intentional. Monochrome palettes, quality basics, and streamlined silhouettes.",
    keywords: ["clean", "simple", "quality", "streamlined"],
    colors: ["black", "white", "grey", "beige", "navy"],
  },
};

export interface StyleArchetypeInfo {
  name: string;
  description: string;
  keywords: string[];
  colors: string[];
}

// --- Wardrobe ---

export type ClothingCategory =
  | "tops"
  | "bottoms"
  | "dresses"
  | "outerwear"
  | "shoes"
  | "accessories"
  | "activewear"
  | "formal";

export type Season = "spring" | "summer" | "fall" | "winter";
export type Occasion = "work" | "casual" | "formal" | "date" | "active" | "travel";

export interface WardrobeItem {
  id: string;
  userId: string;
  name: string;
  category: ClothingCategory;
  color: string;
  brand: string;
  imageUrl: string | null;
  seasons: Season[];
  occasions: Occasion[];
  lastWorn: string | null;
  wearCount: number;
  favorite: boolean;
  notes: string;
  createdAt: string;
}

// --- Outfit System ---

export interface Outfit {
  id: string;
  userId: string;
  date: string;
  occasion: Occasion;
  items: OutfitItem[];
  weather: WeatherData;
  rating: number | null;
  feedback: string | null;
  worn: boolean;
  generatedBy: "ai" | "user";
  createdAt: string;
}

export interface OutfitItem {
  wardrobeItemId: string;
  role: "top" | "bottom" | "layer" | "shoes" | "accessory" | "dress";
}

// --- Weather ---

export interface WeatherData {
  temperature: number;
  feelsLike: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  icon: string;
  location: string;
}

// --- AI Analysis Results ---

export interface PhotoAnalysisResult {
  bodyType: BodyType;
  skinTone: SkinTone;
  colorRecommendations: string[];
  styleNotes: string[];
  confidence: number;
}

export interface StyleAnalysisResult {
  primaryArchetype: StyleArchetype;
  secondaryArchetype: StyleArchetype | null;
  confidence: number;
  reasoning: string;
  recommendations: string[];
}

export interface GapAnalysisResult {
  missingEssentials: GapItem[];
  totalBudgetNeeded: number;
  priority: "high" | "medium" | "low";
}

export interface GapItem {
  item: string;
  category: ClothingCategory;
  reason: string;
  priority: "essential" | "recommended" | "nice-to-have";
  estimatedCost: number;
}

export interface OutfitRecommendation {
  items: OutfitItem[];
  reasoning: string;
  styleNotes: string;
  weatherSuitability: string;
  alternativeOptions: OutfitItem[][];
}

// --- Onboarding ---

export interface OnboardingData {
  step: number;
  name: string;
  email: string;
  gender: Gender;
  age: number;
  height: string;
  weight: string;
  lifestyle: string[];
  budget: BudgetRange;
  colorPreferences: string[];
  photoFile: File | null;
  photoAnalysis: PhotoAnalysisResult | null;
}

// --- API Response Types ---

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// --- Zapier Webhook ---

export interface ZapierPayload {
  event: string;
  userId: string;
  data: Record<string, unknown>;
  timestamp: string;
}
