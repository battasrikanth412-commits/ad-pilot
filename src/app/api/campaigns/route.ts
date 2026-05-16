import { getAuthenticatedUser } from "@/lib/auth";
import { getCampaigns } from "@/lib/db";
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

    const campaigns = await getCampaigns(user.id);
    return secureJson(campaigns);
  } catch (error) {
    logError("/api/campaigns", error);
    return errorResponse(500, "Internal server error");
  }
}
