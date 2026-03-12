export interface OutfitRecommendation {
  outfit: {
    top: { itemId: string; name: string };
    bottom: { itemId: string; name: string };
    shoes: { itemId: string; name: string };
    outerwear: { itemId: string; name: string } | null;
    accessories: { itemId: string; name: string }[];
  };
  styling: {
    whyItWorks: string;
    stylingTips: string[];
    weatherNote: string;
  };
  alternative: {
    swap: string;
    with: { itemId: string; name: string };
    reason: string;
  };
  mood: string;
}

export interface OutfitLog {
  id: string;
  userId: string;
  date: string;
  items: string[];
  occasion: string;
  weather: {
    temp: number;
    condition: string;
    humidity: number;
  };
  rating: number | null;
  feedback: string;
  aiGenerated: boolean;
}

export interface WeatherData {
  location: string;
  date: string;
  temperature: {
    high: number;
    low: number;
    feelsLike: number;
  };
  condition: string;
  humidity: number;
  precipitation: number;
  uvIndex: number;
}
