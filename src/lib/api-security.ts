// ─── API Security Helpers ──────────────────────────────────────────
// Shared utilities for all API routes: rate limiting, error handling,
// cache control, and CSRF protection.

import { NextResponse } from "next/server";
import { checkRateLimit } from "./rate-limit";

// ─── Rate Limiting ──────────────────────────────────────────────
export function enforceRateLimit(
  request: Request,
  config?: { maxRequests?: number; windowMs?: number; prefix?: string }
) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  const prefix = config?.prefix || "api";
  const result = checkRateLimit(`${prefix}:${ip}`, {
    maxRequests: config?.maxRequests || 60,
    windowMs: config?.windowMs || 60000,
  });

  if (!result.allowed) {
    return NextResponse.json(
      { error: "Too many requests" },
      {
        status: 429,
        headers: {
          "Retry-After": String(result.retryAfter),
          ...NO_CACHE_HEADERS,
        },
      }
    );
  }
  return null; // allowed
}

// ─── Cache Control ──────────────────────────────────────────────
// Sensitive API data must never be cached by browsers, CDNs, or proxies.
export const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
} as const;

/**
 * Create a JSON response with security headers (no-cache).
 */
export function secureJson(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: NO_CACHE_HEADERS,
  });
}

// ─── Error Handling ──────────────────────────────────────────────
/**
 * Sanitized error logging — never exposes stack traces or SQL queries.
 */
export function logError(route: string, error: unknown) {
  const safeError = {
    route,
    message: error instanceof Error ? error.message : "Unknown error",
    name: error instanceof Error ? error.name : undefined,
    timestamp: new Date().toISOString(),
  };
  console.error("API Error:", JSON.stringify(safeError));
}

/**
 * Standard error response — generic message to client.
 */
export function errorResponse(status: number, message: string) {
  return secureJson({ error: message }, status);
}

// ─── CSRF Protection ─────────────────────────────────────────────
/**
 * Validates that mutation requests originate from our own domain.
 * Returns an error response if the origin doesn't match, null if OK.
 */
export function enforceCsrf(request: Request) {
  const origin = request.headers.get("origin");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;

  // Allow requests without an Origin header (same-origin, non-browser)
  if (!origin) return null;

  // Allow if origin matches the configured app URL
  if (appUrl && origin === appUrl) return null;

  // Allow localhost in development
  if (
    process.env.NODE_ENV !== "production" &&
    (origin.startsWith("http://localhost") ||
      origin.startsWith("http://127.0.0.1"))
  ) {
    return null;
  }

  return errorResponse(403, "Forbidden");
}
