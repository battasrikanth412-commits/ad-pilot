import {
  getAuthenticatedUser,
  verifyOptimizationOwnership,
} from "@/lib/auth";
import {
  getOptimizations,
  applyOptimization,
  revertOptimization,
} from "@/lib/db";
import {
  optimizationActionSchema,
  validateBody,
  safeParseJSON,
} from "@/lib/validations";
import {
  enforceRateLimit,
  enforceCsrf,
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

    const optimizations = await getOptimizations(user.id);
    return secureJson(optimizations);
  } catch (error) {
    logError("/api/optimizations GET", error);
    return errorResponse(500, "Internal server error");
  }
}

export async function PATCH(request: Request) {
  // CSRF protection for mutation
  const csrfError = enforceCsrf(request);
  if (csrfError) return csrfError;

  const rateLimited = enforceRateLimit(request, {
    maxRequests: 20,
    windowMs: 60000,
    prefix: "mutation",
  });
  if (rateLimited) return rateLimited;

  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return errorResponse(401, "Unauthorized");
    }

    // Safe JSON parsing — won't throw on malformed body
    const body = await safeParseJSON(request);
    if (body === null) {
      return errorResponse(400, "Invalid JSON body");
    }

    // Validate input with Zod
    const validation = validateBody(optimizationActionSchema, body);
    if (!validation.success) {
      return secureJson(validation.error, 400);
    }

    const { id, action } = validation.data;

    // Verify ownership — prevent modifying another user's optimizations
    const isOwner = await verifyOptimizationOwnership(user.id, id);
    if (!isOwner) {
      return errorResponse(404, "Optimization not found");
    }

    let result;
    if (action === "apply") {
      result = await applyOptimization(id);
    } else {
      result = await revertOptimization(id);
    }

    return secureJson(result);
  } catch (error) {
    logError("/api/optimizations PATCH", error);
    return errorResponse(500, "Internal server error");
  }
}
