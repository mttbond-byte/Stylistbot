import { submitOutfitFeedback } from "@/lib/notion";
import { apiHandler, successResponse } from "@/lib/api-handler";
import { ValidationError } from "@/lib/errors";
import { z } from "zod";

const FeedbackSchema = z.object({
  rating: z.number().min(1).max(5),
  feedback: z.string().optional(),
});

export const POST = apiHandler(async (req, { params }) => {
  const body = await req.json();
  const parsed = FeedbackSchema.safeParse(body);

  if (!parsed.success) {
    throw new ValidationError("Invalid feedback", {
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  await submitOutfitFeedback(
    params.outfitId,
    parsed.data.rating,
    parsed.data.feedback || ""
  );

  return successResponse({ submitted: true });
});
