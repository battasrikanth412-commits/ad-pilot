// ─── Google OAuth: Start Connection ────────────────────────────────
// POST /api/google/connect
// Generates the Google OAuth consent URL and returns it.
// The frontend redirects the user to this URL.

import { getAuthenticatedUser } from "@/lib/auth";
import { getAuthorizationUrl } from "@/lib/google-ads/oauth";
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
    prefix: "oauth",
  });
  if (rateLimited) return rateLimited;

  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return errorResponse(401, "Unauthorized");
    }

    const authUrl = getAuthorizationUrl(user.id);
    return secureJson({ url: authUrl });
  } catch (error) {
    logError("/api/google/connect", error);
    return errorResponse(500, "Failed to generate authorization URL");
  }
}
