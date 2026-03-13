import { Client } from "@notionhq/client";
import type { UserProfile } from "@/types/user";
import type { WardrobeItem, CreateWardrobeItemInput } from "@/types/wardrobe";
import type { OutfitLog } from "@/types/outfit";

const notion = new Client({
  auth: process.env.NOTION_TOKEN,
});

const USERS_DB = process.env.NOTION_USERS_DB_ID!;
const WARDROBE_DB = process.env.NOTION_WARDROBE_DB_ID!;
const OUTFITS_DB = process.env.NOTION_OUTFITS_DB_ID!;
const PROFILES_DB = process.env.NOTION_PROFILES_DB_ID!;

// Simple in-memory cache for Notion rate limiting (3 req/s)
const cache = new Map<string, { data: unknown; expiry: number }>();

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry || Date.now() > entry.expiry) {
    cache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCache(key: string, data: unknown, ttlMs: number) {
  cache.set(key, { data, expiry: Date.now() + ttlMs });
}

// Request queue for Notion rate limiting
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 340; // ~3 req/s

async function rateLimitedRequest<T>(fn: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const waitTime = Math.max(0, lastRequestTime + MIN_REQUEST_INTERVAL - now);
  if (waitTime > 0) {
    await new Promise((resolve) => setTimeout(resolve, waitTime));
  }
  lastRequestTime = Date.now();
  return fn();
}

export async function createUser(
  data: Partial<UserProfile>
): Promise<string> {
  const page = await rateLimitedRequest(() =>
    notion.pages.create({
      parent: { database_id: USERS_DB },
      properties: {
        Name: { title: [{ text: { content: data.name || "" } }] },
        Email: { email: data.email || "" },
        Gender: { select: { name: data.gender || "prefer-not-to-say" } },
        "Age Range": { select: { name: data.ageRange || "25-34" } },
        Location: { rich_text: [{ text: { content: data.location || "" } }] },
        Occupation: {
          select: { name: data.occupation || "other" },
        },
        "Onboarding Completed": { checkbox: false },
      },
    })
  );
  return page.id;
}

export async function getUser(userId: string): Promise<UserProfile | null> {
  const cacheKey = `user:${userId}`;
  const cached = getCached<UserProfile>(cacheKey);
  if (cached) return cached;

  try {
    const page = await rateLimitedRequest(() =>
      notion.pages.retrieve({ page_id: userId })
    );
    const user = mapNotionPageToUser(page);
    setCache(cacheKey, user, 60_000); // Cache for 1 minute
    return user;
  } catch {
    return null;
  }
}

export async function updateUser(
  userId: string,
  data: Partial<UserProfile>
): Promise<void> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const properties: any = {};

  if (data.name)
    properties.Name = { title: [{ text: { content: data.name } }] };
  if (data.email) properties.Email = { email: data.email };
  if (data.gender) properties.Gender = { select: { name: data.gender } };
  if (data.ageRange)
    properties["Age Range"] = { select: { name: data.ageRange } };
  if (data.location)
    properties.Location = {
      rich_text: [{ text: { content: data.location } }],
    };
  if (data.occupation)
    properties.Occupation = { select: { name: data.occupation } };
  if (data.bodyType)
    properties["Body Type"] = { select: { name: data.bodyType } };
  if (data.skinTone)
    properties["Skin Tone"] = {
      rich_text: [{ text: { content: data.skinTone } }],
    };
  if (data.colorSeason)
    properties["Color Season"] = { select: { name: data.colorSeason } };
  if (data.styleArchetype)
    properties["Style Archetype"] = { select: { name: data.styleArchetype } };
  if (data.onboardingCompleted !== undefined)
    properties["Onboarding Completed"] = {
      checkbox: data.onboardingCompleted,
    };

  await rateLimitedRequest(() =>
    notion.pages.update({ page_id: userId, properties })
  );
  cache.delete(`user:${userId}`);
}

export async function addWardrobeItem(
  userId: string,
  data: CreateWardrobeItemInput
): Promise<string> {
  const page = await rateLimitedRequest(() =>
    notion.pages.create({
      parent: { database_id: WARDROBE_DB },
      properties: {
        Name: { title: [{ text: { content: data.name } }] },
        "User ID": { rich_text: [{ text: { content: userId } }] },
        Category: { select: { name: data.category } },
        Color: { rich_text: [{ text: { content: data.color } }] },
        Season: {
          multi_select: data.season.map((s) => ({ name: s })),
        },
        Occasion: {
          multi_select: data.occasion.map((o) => ({ name: o })),
        },
        "Wear Count": { number: 0 },
        Rating: { number: 0 },
      },
    })
  );
  cache.delete(`wardrobe:${userId}`);
  return page.id;
}

export async function getWardrobeItems(
  userId: string
): Promise<WardrobeItem[]> {
  const cacheKey = `wardrobe:${userId}`;
  const cached = getCached<WardrobeItem[]>(cacheKey);
  if (cached) return cached;

  const response = await rateLimitedRequest(() =>
    notion.databases.query({
      database_id: WARDROBE_DB,
      filter: {
        property: "User ID",
        rich_text: { equals: userId },
      },
    })
  );

  const items = response.results.map(mapNotionPageToWardrobeItem);
  setCache(cacheKey, items, 120_000); // Cache for 2 minutes
  return items;
}

export async function createOutfitLog(
  data: Omit<OutfitLog, "id">
): Promise<string> {
  const page = await rateLimitedRequest(() =>
    notion.pages.create({
      parent: { database_id: OUTFITS_DB },
      properties: {
        Date: { date: { start: data.date } },
        "User ID": { rich_text: [{ text: { content: data.userId } }] },
        Occasion: { select: { name: data.occasion } },
        "AI Generated": { checkbox: data.aiGenerated },
        Items: {
          rich_text: [{ text: { content: JSON.stringify(data.items) } }],
        },
        Weather: {
          rich_text: [{ text: { content: JSON.stringify(data.weather) } }],
        },
      },
    })
  );
  return page.id;
}

export async function submitOutfitFeedback(
  outfitId: string,
  rating: number,
  feedback: string
): Promise<void> {
  await rateLimitedRequest(() =>
    notion.pages.update({
      page_id: outfitId,
      properties: {
        Rating: { number: rating },
        Feedback: { rich_text: [{ text: { content: feedback } }] },
      },
    })
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapNotionPageToUser(page: any): UserProfile {
  const props = page.properties;
  return {
    id: page.id,
    name: props.Name?.title?.[0]?.text?.content || "",
    email: props.Email?.email || "",
    gender: props.Gender?.select?.name || "",
    ageRange: props["Age Range"]?.select?.name || "",
    location: props.Location?.rich_text?.[0]?.text?.content || "",
    occupation: props.Occupation?.select?.name || "",
    budget: {
      min: props["Budget Min"]?.number || 0,
      max: props["Budget Max"]?.number || 0,
    },
    bodyType: props["Body Type"]?.select?.name || "",
    skinTone: props["Skin Tone"]?.rich_text?.[0]?.text?.content || "",
    colorSeason: props["Color Season"]?.select?.name || "",
    styleArchetype: props["Style Archetype"]?.select?.name || "",
    onboardingCompleted: props["Onboarding Completed"]?.checkbox || false,
    colorPreferences: [],
    colorAvoids: [],
    fitPreference: "",
    lifestyleActivities: [],
    socialFrequency: "",
    createdAt: page.created_time,
    updatedAt: page.last_edited_time,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapNotionPageToWardrobeItem(page: any): WardrobeItem {
  const props = page.properties;
  return {
    id: page.id,
    userId: props["User ID"]?.rich_text?.[0]?.text?.content || "",
    name: props.Name?.title?.[0]?.text?.content || "",
    category: props.Category?.select?.name || "tops",
    subcategory: props.Subcategory?.select?.name || "",
    color: props.Color?.rich_text?.[0]?.text?.content || "",
    pattern: props.Pattern?.select?.name || "",
    season: props.Season?.multi_select?.map((s: { name: string }) => s.name) || [],
    occasion: props.Occasion?.multi_select?.map((o: { name: string }) => o.name) || [],
    imageUrl: props["Image URL"]?.url || "",
    lastWorn: props["Last Worn"]?.date?.start || null,
    wearCount: props["Wear Count"]?.number || 0,
    rating: props.Rating?.number || 0,
    notes: props.Notes?.rich_text?.[0]?.text?.content || "",
  };
}

export { notion, USERS_DB, WARDROBE_DB, OUTFITS_DB, PROFILES_DB };
