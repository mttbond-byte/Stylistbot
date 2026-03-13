import { getUser, updateUser } from "@/lib/notion";
import { apiHandler, successResponse } from "@/lib/api-handler";
import { NotFoundError, ValidationError } from "@/lib/errors";
import { UpdateUserSchema } from "@/types/user";

export const GET = apiHandler(async (_req, { params }) => {
  const user = await getUser(params.id);
  if (!user) throw new NotFoundError("User");
  return successResponse(user);
});

export const PUT = apiHandler(async (req, { params }) => {
  const body = await req.json();
  const parsed = UpdateUserSchema.safeParse(body);

  if (!parsed.success) {
    throw new ValidationError("Invalid update data", {
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  const user = await getUser(params.id);
  if (!user) throw new NotFoundError("User");

  await updateUser(params.id, parsed.data);
  return successResponse({ id: params.id, ...parsed.data });
});
