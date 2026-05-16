// ─── AI Analysis API ──────────────────────────────────────────────
// POST /api/insights/generate
// Triggers AI analysis for the authenticated user's campaigns.

import { getAuthenticatedUser } from "@/lib/auth";
import { analyzeUserAccount } from "@/lib/ai/analyzer";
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

  // Very strict rate limit — AI analysis is expensive
  const rateLimited = enforceRateLimit(request, {
    maxRequests: 3,
    windowMs: 3600000, // 3 per hour
    prefix: "ai-analysis",
  });
  if (rateLimited) return rateLimited;

  try {
    const user = await getAuthenticatedUser();
    if (!user) return errorResponse(401, "Unauthorized");

    const report = await analyzeUserAccount(user.id);
    return secureJson({
      message: "Analysis complete",
      reportId: report.id,
    });
  } catch (error) {
    logError("/api/insights/generate", error);
    return errorResponse(500, "Analysis failed");
  }
}
