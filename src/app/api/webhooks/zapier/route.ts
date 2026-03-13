import { apiHandler, successResponse } from "@/lib/api-handler";
import { triggerZapierWebhook } from "@/lib/zapier";
import { ValidationError } from "@/lib/errors";

export const POST = apiHandler(async (req) => {
  const body = await req.json();

  if (!body.event || !body.userId) {
    throw new ValidationError("event and userId are required");
  }

  const success = await triggerZapierWebhook({
    event: body.event,
    userId: body.userId,
    data: body.data || {},
    timestamp: new Date().toISOString(),
  });

  return successResponse({ triggered: success });
});
