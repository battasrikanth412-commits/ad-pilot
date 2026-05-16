import { getAuthenticatedUser } from "@/lib/auth";
import { getLatestInsight } from "@/lib/db";
import {
  enforceRateLimit,
  secureJson,
  errorResponse,
  logError,
} from "@/lib/api-security";

export async function GET(request: Request) {
  const rateLimited = enforceRateLimit(request);
  if (rateLimited) return rateLimited;

  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return errorResponse(401, "Unauthorized");
    }

    const insight = await getLatestInsight(user.id);

    if (!insight) {
      return errorResponse(404, "No insights available");
    }

    return secureJson(insight);
  } catch (error) {
    logError("/api/insights", error);
    return errorResponse(500, "Internal server error");
  }
}
