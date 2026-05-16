import { getAuthenticatedUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import {
  userUpdateSchema,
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

    // Return user profile (excluding internal fields)
    return secureJson({
      id: user.id,
      name: user.name,
      email: user.email,
      company: user.company,
      plan: user.plan,
      createdAt: user.createdAt,
    });
  } catch (error) {
    logError("/api/user GET", error);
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

    // Safe JSON parsing
    const body = await safeParseJSON(request);
    if (body === null) {
      return errorResponse(400, "Invalid JSON body");
    }

    const validation = validateBody(userUpdateSchema, body);
    if (!validation.success) {
      return secureJson(validation.error, 400);
    }

    // SECURITY: Explicit field picking — only allow name and company
    const { name, company } = validation.data;
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(name !== undefined && { name }),
        ...(company !== undefined && { company }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        company: true,
        plan: true,
      },
    });

    return secureJson(updated);
  } catch (error) {
    logError("/api/user PATCH", error);
    return errorResponse(500, "Internal server error");
  }
}
