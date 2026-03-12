import { z } from "zod";

export const WardrobeCategories = [
  "tops",
  "bottoms",
  "dresses",
  "outerwear",
  "shoes",
  "accessories",
] as const;

export const Seasons = ["spring", "summer", "autumn", "winter"] as const;

export const Occasions = [
  "work",
  "casual",
  "formal",
  "date-night",
  "active",
  "lounge",
] as const;

export const CreateWardrobeItemSchema = z.object({
  name: z.string().min(1).max(200),
  category: z.enum(WardrobeCategories),
  subcategory: z.string().optional(),
  color: z.string().min(1),
  pattern: z.string().optional(),
  season: z.array(z.enum(Seasons)).min(1),
  occasion: z.array(z.enum(Occasions)).min(1),
  imageUrl: z.string().url().optional(),
  notes: z.string().optional(),
});

export type CreateWardrobeItemInput = z.infer<typeof CreateWardrobeItemSchema>;

export interface WardrobeItem {
  id: string;
  userId: string;
  name: string;
  category: (typeof WardrobeCategories)[number];
  subcategory: string;
  color: string;
  pattern: string;
  season: string[];
  occasion: string[];
  imageUrl: string;
  lastWorn: string | null;
  wearCount: number;
  rating: number;
  notes: string;
}
