import { create } from "zustand";

export interface OnboardingData {
  // Step 1: Basic Info
  name: string;
  email: string;
  gender: string;
  ageRange: string;
  location: string;

  // Step 2: Lifestyle
  occupation: string;
  lifestyleActivities: string[];
  socialFrequency: string;
  exerciseLevel: string;
  budgetMin: number;
  budgetMax: number;

  // Step 3: Preferences
  colorLoves: string[];
  colorAvoids: string[];
  patternPreferences: string[];
  fitPreference: string;

  // Step 4: Photo Analysis
  photoUrl: string;
  bodyType: string;
  skinTone: string;
  colorSeason: string;
  analysisComplete: boolean;

  // Step 5: Wardrobe
  wardrobePhotos: string[];
}

interface OnboardingStore {
  currentStep: number;
  data: OnboardingData;
  userId: string | null;
  setStep: (step: number) => void;
  updateData: (partial: Partial<OnboardingData>) => void;
  setUserId: (id: string) => void;
  nextStep: () => void;
  prevStep: () => void;
  reset: () => void;
}

const initialData: OnboardingData = {
  name: "",
  email: "",
  gender: "",
  ageRange: "",
  location: "",
  occupation: "",
  lifestyleActivities: [],
  socialFrequency: "",
  exerciseLevel: "",
  budgetMin: 0,
  budgetMax: 0,
  colorLoves: [],
  colorAvoids: [],
  patternPreferences: [],
  fitPreference: "",
  photoUrl: "",
  bodyType: "",
  skinTone: "",
  colorSeason: "",
  analysisComplete: false,
  wardrobePhotos: [],
};

export const useOnboardingStore = create<OnboardingStore>((set) => ({
  currentStep: 1,
  data: initialData,
  userId: null,
  setStep: (step) => set({ currentStep: step }),
  updateData: (partial) =>
    set((state) => ({ data: { ...state.data, ...partial } })),
  setUserId: (id) => set({ userId: id }),
  nextStep: () => set((state) => ({ currentStep: Math.min(state.currentStep + 1, 5) })),
  prevStep: () => set((state) => ({ currentStep: Math.max(state.currentStep - 1, 1) })),
  reset: () => set({ currentStep: 1, data: initialData, userId: null }),
}));
