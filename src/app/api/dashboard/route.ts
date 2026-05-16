import { getAuthenticatedUser } from "@/lib/auth";
import {
  getDashboardStats,
  getCampaigns,
  generateSpendChartData,
  generateHealthChartData,
} from "@/lib/db";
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

    const [stats, campaigns] = await Promise.all([
      getDashboardStats(user.id),
      getCampaigns(user.id),
    ]);

    return secureJson({
      stats,
      spendChartData: generateSpendChartData(),
      healthChartData: generateHealthChartData(campaigns),
      campaigns: campaigns.slice(0, 5),
    });
  } catch (error) {
    logError("/api/dashboard", error);
    return errorResponse(500, "Internal server error");
  }
}
