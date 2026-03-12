import { getWardrobeItems, addWardrobeItem } from "@/lib/notion";
import { CreateWardrobeItemSchema } from "@/types/wardrobe";
import { apiHandler, successResponse } from "@/lib/api-handler";
import { ValidationError } from "@/lib/errors";

export const GET = apiHandler(async (_req, { params }) => {
  const items = await getWardrobeItems(params.id);
  return successResponse(items);
});

export const POST = apiHandler(async (req, { params }) => {
  const body = await req.json();
  const parsed = CreateWardrobeItemSchema.safeParse(body);

  if (!parsed.success) {
    throw new ValidationError("Invalid wardrobe item", {
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  const itemId = await addWardrobeItem(params.id, parsed.data);
  return successResponse({ id: itemId }, 201);
});
