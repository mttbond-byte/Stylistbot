import type { ZapierWebhookPayload } from "@/types/api";

const ZAPIER_WEBHOOK_BASE_URL = process.env.ZAPIER_WEBHOOK_BASE_URL;

export async function triggerZapierWebhook(
  payload: ZapierWebhookPayload
): Promise<boolean> {
  if (!ZAPIER_WEBHOOK_BASE_URL) {
    console.warn("Zapier webhook URL not configured, skipping");
    return false;
  }

  try {
    const response = await fetch(ZAPIER_WEBHOOK_BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error(`Zapier webhook failed: ${response.status}`);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Zapier webhook error:", error);
    return false;
  }
}

export async function notifyOnboardingComplete(
  userId: string,
  userName: string,
  email: string
) {
  return triggerZapierWebhook({
    event: "onboarding_complete",
    userId,
    data: { userName, email },
    timestamp: new Date().toISOString(),
  });
}

export async function notifyProfileGenerated(
  userId: string,
  archetype: string
) {
  return triggerZapierWebhook({
    event: "profile_generated",
    userId,
    data: { archetype },
    timestamp: new Date().toISOString(),
  });
}

export async function notifyOutfitReady(
  userId: string,
  outfitSummary: string
) {
  return triggerZapierWebhook({
    event: "outfit_ready",
    userId,
    data: { outfitSummary },
    timestamp: new Date().toISOString(),
  });
}

export async function notifyGapIdentified(
  userId: string,
  gaps: string[]
) {
  return triggerZapierWebhook({
    event: "gap_identified",
    userId,
    data: { gaps },
    timestamp: new Date().toISOString(),
  });
}
