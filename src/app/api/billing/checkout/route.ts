// ─── Stripe Billing API ───────────────────────────────────────────
// POST /api/billing/checkout — Create a checkout session
// POST /api/billing/portal  — Create a billing portal session

import { getAuthenticatedUser } from "@/lib/auth";
import { createCheckoutSession, type PlanKey } from "@/lib/stripe/client";
import { safeParseJSON } from "@/lib/validations";
import {
  enforceRateLimit,
  enforceCsrf,
  secureJson,
  errorResponse,
  logError,
} from "@/lib/api-security";
import { z } from "zod";

const checkoutSchema = z.object({
  plan: z.enum(["starter", "growth", "agency"]),
});

export async function POST(request: Request) {
  const csrfError = enforceCsrf(request);
  if (csrfError) return csrfError;

  const rateLimited = enforceRateLimit(request, {
    maxRequests: 10,
    windowMs: 60000,
    prefix: "billing",
  });
  if (rateLimited) return rateLimited;

  try {
    const user = await getAuthenticatedUser();
    if (!user) return errorResponse(401, "Unauthorized");

    const body = await safeParseJSON(request);
    if (!body) return errorResponse(400, "Invalid JSON");

    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) return errorResponse(400, "Invalid plan");

    const url = await createCheckoutSession(
      user.id,
      user.email,
      parsed.data.plan as PlanKey,
      user.stripeCustomerId
    );

    return secureJson({ url });
  } catch (error) {
    logError("/api/billing/checkout", error);
    return errorResponse(500, "Failed to create checkout session");
  }
}
