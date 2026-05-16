// ─── Input Validation Schemas ──────────────────────────────────────
// Zod schemas for all API request bodies.
// SECURITY: All schemas use .strict() to reject unknown properties.

import { z } from "zod";

// ─── Optimization Actions ────────────────────────────────────────
export const optimizationActionSchema = z
  .object({
    id: z.string().min(1, "Optimization ID is required").max(100),
    action: z.enum(["apply", "revert"], {
      errorMap: () => ({ message: "Action must be 'apply' or 'revert'" }),
    }),
  })
  .strict();

// ─── User Profile Update ─────────────────────────────────────────
export const userUpdateSchema = z
  .object({
    name: z.string().min(1).max(100).optional(),
    company: z.string().min(1).max(200).optional(),
  })
  .strict();

// ─── Campaign ID Params ──────────────────────────────────────────
export const campaignIdSchema = z
  .object({
    id: z.string().min(1).max(100),
  })
  .strict();

// ─── Generic API Error Response ──────────────────────────────────
export interface ApiError {
  error: string;
  details?: z.ZodIssue[];
}

/**
 * Validate request body against a Zod schema.
 * SECURITY: In production, error details are omitted to prevent
 * schema structure leakage to attackers.
 */
export function validateBody<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; error: ApiError } {
  const result = schema.safeParse(data);
  if (!result.success) {
    return {
      success: false,
      error: {
        error: "Validation failed",
        ...(process.env.NODE_ENV !== "production" && {
          details: result.error.issues,
        }),
      },
    };
  }
  return { success: true, data: result.data };
}

/**
 * Safely parse a JSON request body. Returns null on invalid JSON.
 */
export async function safeParseJSON(
  request: Request
): Promise<unknown | null> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
