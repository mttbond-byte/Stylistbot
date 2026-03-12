import { updateUser } from "@/lib/notion";
import { notifyOnboardingComplete } from "@/lib/zapier";
import { apiHandler, successResponse } from "@/lib/api-handler";

export const POST = apiHandler(async (req, { params }) => {
  const body = await req.json();

  await updateUser(params.id, { onboardingCompleted: true });

  // Trigger Zapier webhook (fire and forget)
  notifyOnboardingComplete(
    params.id,
    body.userName || "",
    body.email || ""
  ).catch(console.error);

  return successResponse({ completed: true });
});
