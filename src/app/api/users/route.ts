import { NextResponse } from "next/server";
import { CreateUserSchema } from "@/types/user";
import { createUser } from "@/lib/notion";
import { apiHandler, successResponse } from "@/lib/api-handler";
import { ValidationError } from "@/lib/errors";

export const POST = apiHandler(async (req) => {
  const body = await req.json();
  const parsed = CreateUserSchema.safeParse(body);

  if (!parsed.success) {
    throw new ValidationError("Invalid user data", {
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  const userId = await createUser(parsed.data);
  return successResponse({ id: userId }, 201);
});
