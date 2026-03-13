import { z } from "zod";

export const GenderOptions = [
  "male",
  "female",
  "non-binary",
  "prefer-not-to-say",
] as const;

export const AgeRangeOptions = [
  "18-24",
  "25-34",
  "35-44",
  "45-54",
  "55+",
] as const;

export const OccupationOptions = [
  "corporate",
  "creative",
  "remote",
  "healthcare",
  "education",
  "retail",
  "student",
  "other",
] as const;

export const CreateUserSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Valid email is required"),
  gender: z.enum(GenderOptions),
  ageRange: z.enum(AgeRangeOptions),
  location: z.string().min(1, "Location is required"),
});

export const UpdateUserSchema = CreateUserSchema.partial().extend({
  occupation: z.enum(OccupationOptions).optional(),
  budgetMin: z.number().min(0).optional(),
  budgetMax: z.number().min(0).optional(),
  bodyType: z.string().optional(),
  skinTone: z.string().optional(),
  colorSeason: z.string().optional(),
  styleArchetype: z.string().optional(),
  onboardingCompleted: z.boolean().optional(),
  colorPreferences: z.array(z.string()).optional(),
  colorAvoids: z.array(z.string()).optional(),
  fitPreference: z.string().optional(),
  lifestyleActivities: z.array(z.string()).optional(),
  socialFrequency: z.string().optional(),
});

export type CreateUserInput = z.infer<typeof CreateUserSchema>;
export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  gender: string;
  ageRange: string;
  location: string;
  occupation: string;
  budget: { min: number; max: number };
  bodyType: string;
  skinTone: string;
  colorSeason: string;
  styleArchetype: string;
  onboardingCompleted: boolean;
  colorPreferences: string[];
  colorAvoids: string[];
  fitPreference: string;
  lifestyleActivities: string[];
  socialFrequency: string;
  createdAt: string;
  updatedAt: string;
}
