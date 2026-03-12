import type { ZapierPayload } from "@/types";

const ZAPIER_WEBHOOK_URL = process.env.ZAPIER_WEBHOOK_URL;

export async function triggerZapierWebhook(
  event: string,
  userId: string,
  data: Record<string, unknown>
): Promise<void> {
  if (!ZAPIER_WEBHOOK_URL) {
    console.log(`[Zapier] Webhook not configured. Event: ${event}`, data);
    return;
  }

  const payload: ZapierPayload = {
    event,
    userId,
    data,
    timestamp: new Date().toISOString(),
  };

  try {
    const response = await fetch(ZAPIER_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error(`[Zapier] Webhook failed: ${response.status}`);
    }
  } catch (error) {
    console.error("[Zapier] Webhook error:", error);
  }
}

// Pre-defined events
export const ZapierEvents = {
  USER_ONBOARDED: "user.onboarded",
  STYLE_PROFILE_CREATED: "style.profile_created",
  OUTFIT_GENERATED: "outfit.generated",
  OUTFIT_RATED: "outfit.rated",
  WARDROBE_ITEM_ADDED: "wardrobe.item_added",
  GAP_ANALYSIS_COMPLETE: "gap.analysis_complete",
} as const;
