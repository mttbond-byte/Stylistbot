import { getUser } from "@/lib/notion";
import { apiHandler, successResponse } from "@/lib/api-handler";
import { NotFoundError } from "@/lib/errors";

export const GET = apiHandler(async (_req, { params }) => {
  const user = await getUser(params.id);
  if (!user) throw new NotFoundError("User");

  return successResponse({
    archetype: user.styleArchetype,
    bodyType: user.bodyType,
    colorSeason: user.colorSeason,
    skinTone: user.skinTone,
  });
});
