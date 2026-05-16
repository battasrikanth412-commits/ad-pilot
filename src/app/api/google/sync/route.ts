// ─── Google Ads: Manual Sync Trigger ──────────────────────────────
// POST /api/google/sync
// Triggers a manual sync of all Google Ads accounts for the user.
// In production, this also runs on a cron schedule (every 6 hours).

import { getAuthenticatedUser } from "@/lib/auth";
import { syncAllAccounts } from "@/lib/google-ads/sync";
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

  // Strict rate limit — sync is expensive
  const rateLimited = enforceRateLimit(request, {
    maxRequests: 5,
    windowMs: 300000, // 5 requests per 5 minutes
    prefix: "sync",
  });
  if (rateLimited) return rateLimited;

  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return errorResponse(401, "Unauthorized");
    }

    const results = await syncAllAccounts(user.id);
    return secureJson({ results });
  } catch (error) {
    logError("/api/google/sync", error);
    return errorResponse(500, "Sync failed");
  }
}
