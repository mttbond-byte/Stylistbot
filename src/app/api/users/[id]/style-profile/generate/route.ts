import { getUser, getWardrobeItems, updateUser } from "@/lib/notion";
import { identifyStyleArchetype, analyzeWardrobeGaps } from "@/lib/openai";
import { notifyProfileGenerated, notifyGapIdentified } from "@/lib/zapier";
import { apiHandler, successResponse } from "@/lib/api-handler";
import { NotFoundError } from "@/lib/errors";

export const POST = apiHandler(async (_req, { params }) => {
  const user = await getUser(params.id);
  if (!user) throw new NotFoundError("User");

  const wardrobe = await getWardrobeItems(params.id);

  // Identify style archetype
  const styleProfile = await identifyStyleArchetype(user, wardrobe);

  // Save archetype to user profile
  await updateUser(params.id, {
    styleArchetype: styleProfile.primaryArchetype.name,
  });

  // Analyze wardrobe gaps
  const gapAnalysis = await analyzeWardrobeGaps(
    user,
    wardrobe,
    styleProfile.primaryArchetype.name
  );

  // Notify via Zapier
  notifyProfileGenerated(
    params.id,
    styleProfile.primaryArchetype.name
  ).catch(console.error);

  if (gapAnalysis.gaps.length > 0) {
    notifyGapIdentified(
      params.id,
      gapAnalysis.gaps.map((g) => g.item)
    ).catch(console.error);
  }

  return successResponse({ styleProfile, gapAnalysis });
});
