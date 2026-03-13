export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta: {
    timestamp: string;
    requestId: string;
  };
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  meta: {
    timestamp: string;
    requestId: string;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface PhotoAnalysisResult {
  bodyType: {
    classification: string;
    description: string;
    confidence: number;
  };
  skinTone: {
    undertone: "warm" | "cool" | "neutral";
    season: "spring" | "summer" | "autumn" | "winter";
    bestColors: string[];
    avoidColors: string[];
  };
  recommendations: {
    silhouettes: string[];
    patterns: string[];
    highlights: string[];
    accessories: string[];
  };
}

export interface StyleProfile {
  primaryArchetype: {
    name: string;
    confidence: number;
    description: string;
  };
  secondaryArchetype: {
    name: string;
    confidence: number;
    influence: string;
  };
  styleProfile: {
    summary: string;
    strengths: string[];
    growthAreas: string[];
    signatureLook: string;
  };
  colorPalette: {
    primary: string[];
    accent: string[];
    neutral: string[];
  };
}

export interface GapAnalysis {
  wardrobeHealth: {
    score: number;
    summary: string;
    strengths: string[];
    weaknesses: string[];
  };
  gaps: {
    item: string;
    category: string;
    reason: string;
    outfitCombinations: number;
    estimatedCost: { min: number; max: number };
    priority: "essential" | "nice-to-have" | "aspirational";
    suggestedSpecs: string;
  }[];
  shoppingPlan: {
    immediate: string[];
    shortTerm: string[];
    longTerm: string[];
    totalEstimate: { min: number; max: number };
  };
  doNotBuy: string[];
}

export interface ZapierWebhookPayload {
  event:
    | "onboarding_complete"
    | "profile_generated"
    | "outfit_ready"
    | "gap_identified";
  userId: string;
  data: Record<string, unknown>;
  timestamp: string;
}
