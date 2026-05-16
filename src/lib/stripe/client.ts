// ─── Stripe Payments ──────────────────────────────────────────────
// Handles checkout sessions, billing portal, and plan management.

import Stripe from "stripe";

function getStripeClient(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY not configured");
  return new Stripe(key, { apiVersion: "2025-04-30.basil" });
}

// Plan configuration
export const PLANS = {
  free: {
    name: "Free",
    maxAccounts: 1,
    maxCampaigns: 3,
    syncInterval: "weekly",
    aiReports: false,
  },
  starter: {
    name: "Starter",
    maxAccounts: 1,
    maxCampaigns: 10,
    syncInterval: "daily",
    aiReports: true,
    priceId: process.env.STRIPE_STARTER_PRICE_ID,
  },
  growth: {
    name: "Growth",
    maxAccounts: 3,
    maxCampaigns: 25,
    syncInterval: "6hours",
    aiReports: true,
    priceId: process.env.STRIPE_GROWTH_PRICE_ID,
  },
  agency: {
    name: "Agency",
    maxAccounts: 10,
    maxCampaigns: 100,
    syncInterval: "hourly",
    aiReports: true,
    priceId: process.env.STRIPE_AGENCY_PRICE_ID,
  },
} as const;

export type PlanKey = keyof typeof PLANS;

/**
 * Create a Stripe Checkout session for plan upgrade.
 */
export async function createCheckoutSession(
  userId: string,
  userEmail: string,
  plan: PlanKey,
  stripeCustomerId?: string | null
): Promise<string> {
  const stripe = getStripeClient();
  const planConfig = PLANS[plan];
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  if (!("priceId" in planConfig) || !planConfig.priceId) {
    throw new Error(`No price ID configured for plan: ${plan}`);
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    ...(stripeCustomerId
      ? { customer: stripeCustomerId }
      : { customer_email: userEmail }),
    line_items: [{ price: planConfig.priceId, quantity: 1 }],
    success_url: `${appUrl}/dashboard/settings?success=payment`,
    cancel_url: `${appUrl}/dashboard/settings?cancelled=true`,
    metadata: { userId, plan },
    subscription_data: { metadata: { userId, plan } },
  });

  return session.url || "";
}

/**
 * Create a Stripe Billing Portal session (manage subscription).
 */
export async function createPortalSession(
  stripeCustomerId: string
): Promise<string> {
  const stripe = getStripeClient();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const session = await stripe.billingPortal.sessions.create({
    customer: stripeCustomerId,
    return_url: `${appUrl}/dashboard/settings`,
  });

  return session.url;
}

/**
 * Verify and construct a Stripe webhook event.
 */
export async function constructWebhookEvent(
  body: string,
  signature: string
): Promise<Stripe.Event> {
  const stripe = getStripeClient();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error("STRIPE_WEBHOOK_SECRET not configured");
  return stripe.webhooks.constructEvent(body, signature, secret);
}

/**
 * Check if a user's plan allows a specific action.
 */
export function checkPlanLimit(
  plan: string,
  resource: "accounts" | "campaigns",
  currentCount: number
): { allowed: boolean; limit: number } {
  const planKey = (plan || "free") as PlanKey;
  const config = PLANS[planKey] || PLANS.free;
  const limit =
    resource === "accounts" ? config.maxAccounts : config.maxCampaigns;
  return { allowed: currentCount < limit, limit };
}
