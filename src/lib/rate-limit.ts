// ─── Rate Limiting ─────────────────────────────────────────────────
// Simple in-memory rate limiter for API routes.
// In production, use Redis-backed rate limiting for distributed systems.

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

// Clean up expired entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetAt) {
      rateLimitStore.delete(key);
    }
  }
}, 5 * 60 * 1000);

interface RateLimitConfig {
  maxRequests: number; // Max requests per window
  windowMs: number; // Window size in milliseconds
}

const defaultConfig: RateLimitConfig = {
  maxRequests: 60, // 60 requests
  windowMs: 60 * 1000, // per minute
};

/**
 * Check if a request should be rate limited.
 * Returns { allowed: true } or { allowed: false, retryAfter }.
 */
export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig = defaultConfig
): { allowed: true } | { allowed: false; retryAfter: number } {
  const now = Date.now();
  const key = identifier;
  const entry = rateLimitStore.get(key);

  if (!entry || now > entry.resetAt) {
    // New window
    rateLimitStore.set(key, {
      count: 1,
      resetAt: now + config.windowMs,
    });
    return { allowed: true };
  }

  if (entry.count >= config.maxRequests) {
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
    return { allowed: false, retryAfter };
  }

  entry.count++;
  return { allowed: true };
}

// Pre-configured limiters for different endpoints
export const apiLimiter = (id: string) =>
  checkRateLimit(`api:${id}`, { maxRequests: 60, windowMs: 60000 });

export const mutationLimiter = (id: string) =>
  checkRateLimit(`mutation:${id}`, { maxRequests: 20, windowMs: 60000 });
