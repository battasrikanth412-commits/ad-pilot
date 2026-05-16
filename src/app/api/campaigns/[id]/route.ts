import { getAuthenticatedUser, verifyCampaignOwnership } from "@/lib/auth";
import { getCampaignById } from "@/lib/db";
import { campaignIdSchema, validateBody } from "@/lib/validations";
import {
  enforceRateLimit,
  secureJson,
  errorResponse,
  logError,
} from "@/lib/api-security";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const rateLimited = enforceRateLimit(request);
  if (rateLimited) return rateLimited;

  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return errorResponse(401, "Unauthorized");
    }

    const { id } = await params;

    // Validate the campaign ID parameter
    const validation = validateBody(campaignIdSchema, { id });
    if (!validation.success) {
      return errorResponse(400, "Invalid campaign ID");
    }

    // IDOR protection — verify the campaign belongs to this user
    const isOwner = await verifyCampaignOwnership(user.id, id);
    if (!isOwner) {
      return errorResponse(404, "Campaign not found");
    }

    const campaign = await getCampaignById(id);
    return secureJson(campaign);
  } catch (error) {
    logError("/api/campaigns/[id]", error);
    return errorResponse(500, "Internal server error");
  }
}
