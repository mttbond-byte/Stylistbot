import { getUser, getWardrobeItems } from "@/lib/notion";
import { generateDailyOutfit } from "@/lib/openai";
import { getWeather } from "@/lib/weather";
import { notifyOutfitReady } from "@/lib/zapier";
import { apiHandler, successResponse } from "@/lib/api-handler";
import { NotFoundError } from "@/lib/errors";

export const GET = apiHandler(async (req, { params }) => {
  const user = await getUser(params.id);
  if (!user) throw new NotFoundError("User");

  const wardrobe = await getWardrobeItems(params.id);
  if (wardrobe.length === 0) {
    return successResponse({
      message: "Add wardrobe items to get outfit recommendations",
      outfit: null,
    });
  }

  const weather = await getWeather(user.location);

  const url = new URL(req.url);
  const occasion = url.searchParams.get("occasion") || "casual";

  const outfit = await generateDailyOutfit(
    user,
    wardrobe,
    weather,
    [], // TODO: fetch recent outfits
    occasion
  );

  // Notify via Zapier
  notifyOutfitReady(
    params.id,
    `${outfit.outfit.top.name} + ${outfit.outfit.bottom.name}`
  ).catch(console.error);

  return successResponse({ outfit, weather });
});
