import { apiHandler, successResponse } from "@/lib/api-handler";
import { notion } from "@/lib/notion";
import { NotFoundError } from "@/lib/errors";

export const PUT = apiHandler(async (req, { params }) => {
  const body = await req.json();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const properties: any = {};

  if (body.name)
    properties.Name = { title: [{ text: { content: body.name } }] };
  if (body.color)
    properties.Color = {
      rich_text: [{ text: { content: body.color } }],
    };
  if (body.category) properties.Category = { select: { name: body.category } };
  if (body.lastWorn) properties["Last Worn"] = { date: { start: body.lastWorn } };
  if (body.wearCount !== undefined)
    properties["Wear Count"] = { number: body.wearCount };
  if (body.rating !== undefined) properties.Rating = { number: body.rating };

  try {
    await notion.pages.update({ page_id: params.itemId, properties });
  } catch {
    throw new NotFoundError("Wardrobe item");
  }

  return successResponse({ id: params.itemId });
});

export const DELETE = apiHandler(async (_req, { params }) => {
  try {
    await notion.pages.update({
      page_id: params.itemId,
      archived: true,
    });
  } catch {
    throw new NotFoundError("Wardrobe item");
  }

  return successResponse({ deleted: true });
});
