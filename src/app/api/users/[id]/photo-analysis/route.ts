import { analyzePhoto } from "@/lib/openai";
import { updateUser } from "@/lib/notion";
import { apiHandler, successResponse } from "@/lib/api-handler";
import { ValidationError } from "@/lib/errors";

export const POST = apiHandler(async (req, { params }) => {
  const body = await req.json();

  if (!body.imageUrl) {
    throw new ValidationError("imageUrl is required");
  }

  const analysis = await analyzePhoto(body.imageUrl, params.id);

  // Save analysis results to user profile
  await updateUser(params.id, {
    bodyType: analysis.bodyType.classification,
    skinTone: analysis.skinTone.undertone,
    colorSeason: analysis.skinTone.season,
  });

  return successResponse(analysis);
});
