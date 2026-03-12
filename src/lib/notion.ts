import { Client } from "@notionhq/client";
import NodeCache from "node-cache";
import type {
  UserProfile,
  WardrobeItem,
  Outfit,
  ClothingCategory,
  Season,
  Occasion,
  Gender,
  BodyType,
  SkinTone,
  StyleArchetype,
  OutfitItem,
  WeatherData,
} from "@/types";

// Initialize Notion client
const notion = new Client({
  auth: process.env.NOTION_TOKEN,
});

// Cache: 5 minute TTL for most queries, 1 minute for frequently changing data
const cache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

const USERS_DB = process.env.NOTION_USERS_DB!;
const WARDROBE_DB = process.env.NOTION_WARDROBE_DB!;
const OUTFITS_DB = process.env.NOTION_OUTFITS_DB!;

// ============================================================
// User Operations
// ============================================================

export async function createUser(data: Partial<UserProfile>): Promise<UserProfile> {
  const response = await notion.pages.create({
    parent: { database_id: USERS_DB },
    properties: {
      Name: { title: [{ text: { content: data.name || "" } }] },
      Email: { email: data.email || "" },
      Gender: { select: { name: data.gender || "non-binary" } },
      Age: { number: data.age || 0 },
      Height: { rich_text: [{ text: { content: data.height || "" } }] },
      Weight: { rich_text: [{ text: { content: data.weight || "" } }] },
      Lifestyle: {
        multi_select: (data.lifestyle || []).map((l) => ({ name: l })),
      },
      "Budget Min": { number: data.budget?.min || 0 },
      "Budget Max": { number: data.budget?.max || 500 },
      "Color Preferences": {
        multi_select: (data.colorPreferences || []).map((c) => ({ name: c })),
      },
      "Body Type": { select: data.bodyType ? { name: data.bodyType } : null },
      "Skin Tone": { select: data.skinTone ? { name: data.skinTone } : null },
      "Photo URL": { url: data.photoUrl || null },
      "Style Archetype": {
        select: data.styleArchetype ? { name: data.styleArchetype } : null,
      },
      "Onboarding Complete": { checkbox: data.onboardingComplete || false },
    },
  });

  const user = notionPageToUser(response);
  cache.set(`user:${user.id}`, user);
  return user;
}

export async function getUser(id: string): Promise<UserProfile | null> {
  const cached = cache.get<UserProfile>(`user:${id}`);
  if (cached) return cached;

  try {
    const page = await notion.pages.retrieve({ page_id: id });
    const user = notionPageToUser(page);
    cache.set(`user:${user.id}`, user);
    return user;
  } catch {
    return null;
  }
}

export async function getUserByEmail(email: string): Promise<UserProfile | null> {
  const cached = cache.get<UserProfile>(`user:email:${email}`);
  if (cached) return cached;

  const response = await notion.databases.query({
    database_id: USERS_DB,
    filter: {
      property: "Email",
      email: { equals: email },
    },
  });

  if (response.results.length === 0) return null;

  const user = notionPageToUser(response.results[0]);
  cache.set(`user:${user.id}`, user);
  cache.set(`user:email:${email}`, user);
  return user;
}

export async function updateUser(
  id: string,
  data: Partial<UserProfile>
): Promise<UserProfile> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const properties: Record<string, any> = {};

  if (data.name !== undefined)
    properties.Name = { title: [{ text: { content: data.name } }] };
  if (data.gender !== undefined)
    properties.Gender = { select: { name: data.gender } };
  if (data.age !== undefined)
    properties.Age = { number: data.age };
  if (data.height !== undefined)
    properties.Height = { rich_text: [{ text: { content: data.height } }] };
  if (data.weight !== undefined)
    properties.Weight = { rich_text: [{ text: { content: data.weight } }] };
  if (data.lifestyle !== undefined)
    properties.Lifestyle = {
      multi_select: data.lifestyle.map((l) => ({ name: l })),
    };
  if (data.budget !== undefined) {
    properties["Budget Min"] = { number: data.budget.min };
    properties["Budget Max"] = { number: data.budget.max };
  }
  if (data.colorPreferences !== undefined)
    properties["Color Preferences"] = {
      multi_select: data.colorPreferences.map((c) => ({ name: c })),
    };
  if (data.bodyType !== undefined)
    properties["Body Type"] = { select: data.bodyType ? { name: data.bodyType } : null };
  if (data.skinTone !== undefined)
    properties["Skin Tone"] = { select: data.skinTone ? { name: data.skinTone } : null };
  if (data.photoUrl !== undefined)
    properties["Photo URL"] = { url: data.photoUrl };
  if (data.styleArchetype !== undefined)
    properties["Style Archetype"] = {
      select: data.styleArchetype ? { name: data.styleArchetype } : null,
    };
  if (data.onboardingComplete !== undefined)
    properties["Onboarding Complete"] = { checkbox: data.onboardingComplete };

  const response = await notion.pages.update({
    page_id: id,
    properties,
  });

  const user = notionPageToUser(response);
  cache.set(`user:${user.id}`, user);
  cache.del(`user:email:${user.email}`);
  return user;
}

// ============================================================
// Wardrobe Operations
// ============================================================

export async function addWardrobeItem(
  data: Omit<WardrobeItem, "id" | "createdAt" | "wearCount">
): Promise<WardrobeItem> {
  const response = await notion.pages.create({
    parent: { database_id: WARDROBE_DB },
    properties: {
      Name: { title: [{ text: { content: data.name } }] },
      "User ID": { rich_text: [{ text: { content: data.userId } }] },
      Category: { select: { name: data.category } },
      Color: { rich_text: [{ text: { content: data.color } }] },
      Brand: { rich_text: [{ text: { content: data.brand } }] },
      "Image URL": { url: data.imageUrl || null },
      Seasons: { multi_select: data.seasons.map((s) => ({ name: s })) },
      Occasions: { multi_select: data.occasions.map((o) => ({ name: o })) },
      "Last Worn": { date: data.lastWorn ? { start: data.lastWorn } : null },
      Favorite: { checkbox: data.favorite },
      Notes: { rich_text: [{ text: { content: data.notes || "" } }] },
    },
  });

  cache.del(`wardrobe:${data.userId}`);
  return notionPageToWardrobeItem(response);
}

export async function getWardrobe(userId: string): Promise<WardrobeItem[]> {
  const cached = cache.get<WardrobeItem[]>(`wardrobe:${userId}`);
  if (cached) return cached;

  const response = await notion.databases.query({
    database_id: WARDROBE_DB,
    filter: {
      property: "User ID",
      rich_text: { equals: userId },
    },
    sorts: [{ property: "Name", direction: "ascending" }],
  });

  const items = response.results.map(notionPageToWardrobeItem);
  cache.set(`wardrobe:${userId}`, items, 60);
  return items;
}

export async function updateWardrobeItem(
  id: string,
  data: Partial<WardrobeItem>
): Promise<WardrobeItem> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const properties: Record<string, any> = {};

  if (data.name !== undefined)
    properties.Name = { title: [{ text: { content: data.name } }] };
  if (data.category !== undefined)
    properties.Category = { select: { name: data.category } };
  if (data.color !== undefined)
    properties.Color = { rich_text: [{ text: { content: data.color } }] };
  if (data.lastWorn !== undefined)
    properties["Last Worn"] = { date: data.lastWorn ? { start: data.lastWorn } : null };
  if (data.favorite !== undefined)
    properties.Favorite = { checkbox: data.favorite };

  const response = await notion.pages.update({
    page_id: id,
    properties,
  });

  return notionPageToWardrobeItem(response);
}

export async function deleteWardrobeItem(id: string): Promise<void> {
  await notion.pages.update({
    page_id: id,
    archived: true,
  });
}

// ============================================================
// Outfit Operations
// ============================================================

export async function saveOutfit(
  data: Omit<Outfit, "id" | "createdAt">
): Promise<Outfit> {
  const response = await notion.pages.create({
    parent: { database_id: OUTFITS_DB },
    properties: {
      Date: { title: [{ text: { content: data.date } }] },
      "User ID": { rich_text: [{ text: { content: data.userId } }] },
      Occasion: { select: { name: data.occasion } },
      Items: {
        rich_text: [{ text: { content: JSON.stringify(data.items) } }],
      },
      Weather: {
        rich_text: [{ text: { content: JSON.stringify(data.weather) } }],
      },
      Rating: { number: data.rating || 0 },
      Feedback: {
        rich_text: [{ text: { content: data.feedback || "" } }],
      },
      Worn: { checkbox: data.worn },
      "Generated By": { select: { name: data.generatedBy } },
    },
  });

  cache.del(`outfits:${data.userId}`);
  return notionPageToOutfit(response);
}

export async function getOutfits(
  userId: string,
  limit = 30
): Promise<Outfit[]> {
  const cacheKey = `outfits:${userId}:${limit}`;
  const cached = cache.get<Outfit[]>(cacheKey);
  if (cached) return cached;

  const response = await notion.databases.query({
    database_id: OUTFITS_DB,
    filter: {
      property: "User ID",
      rich_text: { equals: userId },
    },
    sorts: [{ property: "Date", direction: "descending" }],
    page_size: limit,
  });

  const outfits = response.results.map(notionPageToOutfit);
  cache.set(cacheKey, outfits, 60);
  return outfits;
}

export async function updateOutfitRating(
  id: string,
  rating: number,
  feedback: string
): Promise<void> {
  await notion.pages.update({
    page_id: id,
    properties: {
      Rating: { number: rating },
      Feedback: { rich_text: [{ text: { content: feedback } }] },
      Worn: { checkbox: true },
    },
  });
}

export async function getRecentlyWornItems(
  userId: string,
  days = 3
): Promise<string[]> {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  const outfits = await getOutfits(userId, 10);
  const recentOutfits = outfits.filter(
    (o) => o.worn && new Date(o.date) >= cutoff
  );

  const itemIds = new Set<string>();
  for (const outfit of recentOutfits) {
    for (const item of outfit.items) {
      itemIds.add(item.wardrobeItemId);
    }
  }

  return Array.from(itemIds);
}

// ============================================================
// Notion Page Converters
// ============================================================

function getProp(page: Record<string, unknown>, key: string): unknown {
  const props = (page as { properties: Record<string, Record<string, unknown>> }).properties;
  return props?.[key];
}

function getTitle(prop: unknown): string {
  const p = prop as { title?: Array<{ plain_text: string }> };
  return p?.title?.[0]?.plain_text || "";
}

function getRichText(prop: unknown): string {
  const p = prop as { rich_text?: Array<{ plain_text: string }> };
  return p?.rich_text?.[0]?.plain_text || "";
}

function getSelect(prop: unknown): string | null {
  const p = prop as { select?: { name: string } | null };
  return p?.select?.name || null;
}

function getMultiSelect(prop: unknown): string[] {
  const p = prop as { multi_select?: Array<{ name: string }> };
  return p?.multi_select?.map((s) => s.name) || [];
}

function getNumber(prop: unknown): number {
  const p = prop as { number?: number | null };
  return p?.number || 0;
}

function getEmail(prop: unknown): string {
  const p = prop as { email?: string | null };
  return p?.email || "";
}

function getUrl(prop: unknown): string | null {
  const p = prop as { url?: string | null };
  return p?.url || null;
}

function getCheckbox(prop: unknown): boolean {
  const p = prop as { checkbox?: boolean };
  return p?.checkbox || false;
}

function getDate(prop: unknown): string | null {
  const p = prop as { date?: { start: string } | null };
  return p?.date?.start || null;
}

function getCreatedTime(page: Record<string, unknown>): string {
  return (page as { created_time: string }).created_time;
}

function getPageId(page: Record<string, unknown>): string {
  return (page as { id: string }).id;
}

function notionPageToUser(page: unknown): UserProfile {
  const p = page as Record<string, unknown>;
  return {
    id: getPageId(p),
    name: getTitle(getProp(p, "Name")),
    email: getEmail(getProp(p, "Email")),
    gender: (getSelect(getProp(p, "Gender")) as Gender) || "non-binary",
    age: getNumber(getProp(p, "Age")),
    height: getRichText(getProp(p, "Height")),
    weight: getRichText(getProp(p, "Weight")),
    lifestyle: getMultiSelect(getProp(p, "Lifestyle")),
    budget: {
      min: getNumber(getProp(p, "Budget Min")),
      max: getNumber(getProp(p, "Budget Max")),
      currency: "USD",
    },
    colorPreferences: getMultiSelect(getProp(p, "Color Preferences")),
    bodyType: getSelect(getProp(p, "Body Type")) as BodyType | null,
    skinTone: getSelect(getProp(p, "Skin Tone")) as SkinTone | null,
    photoUrl: getUrl(getProp(p, "Photo URL")),
    styleArchetype: getSelect(getProp(p, "Style Archetype")) as StyleArchetype | null,
    onboardingComplete: getCheckbox(getProp(p, "Onboarding Complete")),
    createdAt: getCreatedTime(p),
    updatedAt: getCreatedTime(p),
  };
}

function notionPageToWardrobeItem(page: unknown): WardrobeItem {
  const p = page as Record<string, unknown>;
  return {
    id: getPageId(p),
    userId: getRichText(getProp(p, "User ID")),
    name: getTitle(getProp(p, "Name")),
    category: (getSelect(getProp(p, "Category")) as ClothingCategory) || "tops",
    color: getRichText(getProp(p, "Color")),
    brand: getRichText(getProp(p, "Brand")),
    imageUrl: getUrl(getProp(p, "Image URL")),
    seasons: getMultiSelect(getProp(p, "Seasons")) as Season[],
    occasions: getMultiSelect(getProp(p, "Occasions")) as Occasion[],
    lastWorn: getDate(getProp(p, "Last Worn")),
    wearCount: getNumber(getProp(p, "Wear Count")),
    favorite: getCheckbox(getProp(p, "Favorite")),
    notes: getRichText(getProp(p, "Notes")),
    createdAt: getCreatedTime(p),
  };
}

function notionPageToOutfit(page: unknown): Outfit {
  const p = page as Record<string, unknown>;
  const itemsJson = getRichText(getProp(p, "Items"));
  const weatherJson = getRichText(getProp(p, "Weather"));

  return {
    id: getPageId(p),
    userId: getRichText(getProp(p, "User ID")),
    date: getTitle(getProp(p, "Date")),
    occasion: (getSelect(getProp(p, "Occasion")) as Occasion) || "casual",
    items: itemsJson ? (JSON.parse(itemsJson) as OutfitItem[]) : [],
    weather: weatherJson
      ? (JSON.parse(weatherJson) as WeatherData)
      : { temperature: 0, feelsLike: 0, condition: "", humidity: 0, windSpeed: 0, icon: "", location: "" },
    rating: getNumber(getProp(p, "Rating")) || null,
    feedback: getRichText(getProp(p, "Feedback")) || null,
    worn: getCheckbox(getProp(p, "Worn")),
    generatedBy: (getSelect(getProp(p, "Generated By")) as "ai" | "user") || "ai",
    createdAt: getCreatedTime(p),
  };
}
