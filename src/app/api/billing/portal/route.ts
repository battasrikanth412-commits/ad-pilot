// ─── Stripe Billing Portal ────────────────────────────────────────
// POST /api/billing/portal — Redirect to Stripe billing management

import { getAuthenticatedUser } from "@/lib/auth";
import { createPortalSession } from "@/lib/stripe/client";
import {
  enforceRateLimit,
  enforceCsrf,
  secureJson,
  errorResponse,
  logError,
} from "@/lib/api-security";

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

    if (!user.stripeCustomerId) {
      return errorResponse(400, "No active subscription");
    }

    const url = await createPortalSession(user.stripeCustomerId);
    return secureJson({ url });
  } catch (error) {
    logError("/api/billing/portal", error);
    return errorResponse(500, "Failed to create portal session");
  }
}
