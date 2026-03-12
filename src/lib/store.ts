import { create } from "zustand";
import type { OnboardingData, WeatherData } from "@/types";

// ============================================================
// Onboarding Store
// ============================================================

interface OnboardingStore {
  data: OnboardingData;
  setStep: (step: number) => void;
  updateData: (partial: Partial<OnboardingData>) => void;
  reset: () => void;
}

const initialOnboarding: OnboardingData = {
  step: 1,
  name: "",
  email: "",
  gender: "female",
  age: 25,
  height: "",
  weight: "",
  lifestyle: [],
  budget: { min: 100, max: 300, currency: "USD" },
  colorPreferences: [],
  photoFile: null,
  photoAnalysis: null,
};

export const useOnboardingStore = create<OnboardingStore>((set) => ({
  data: initialOnboarding,
  setStep: (step) => set((state) => ({ data: { ...state.data, step } })),
  updateData: (partial) =>
    set((state) => ({ data: { ...state.data, ...partial } })),
  reset: () => set({ data: initialOnboarding }),
}));

// ============================================================
// App UI Store
// ============================================================

interface AppStore {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  weather: WeatherData | null;
  setWeather: (weather: WeatherData) => void;
  location: string;
  setLocation: (location: string) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  sidebarOpen: false,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  weather: null,
  setWeather: (weather) => set({ weather }),
  location: "",
  setLocation: (location) => set({ location }),
}));
