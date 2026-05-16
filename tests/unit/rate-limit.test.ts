import { describe, it, expect } from "vitest";
import { checkRateLimit } from "@/lib/rate-limit";

describe("Rate Limiter", () => {
  it("allows requests within the limit", () => {
    const id = `test-${Date.now()}-allow`;
    const result = checkRateLimit(id, { maxRequests: 5, windowMs: 60000 });
    expect(result.allowed).toBe(true);
  });

  it("blocks requests after exceeding the limit", () => {
    const id = `test-${Date.now()}-block`;
    const config = { maxRequests: 3, windowMs: 60000 };

    // Use up all 3 allowed requests
    checkRateLimit(id, config);
    checkRateLimit(id, config);
    checkRateLimit(id, config);

    // 4th request should be blocked
    const result = checkRateLimit(id, config);
    expect(result.allowed).toBe(false);
    if (!result.allowed) {
      expect(result.retryAfter).toBeGreaterThan(0);
    }
  });

  it("uses different windows for different identifiers", () => {
    const id1 = `test-${Date.now()}-user1`;
    const id2 = `test-${Date.now()}-user2`;
    const config = { maxRequests: 1, windowMs: 60000 };

    checkRateLimit(id1, config);
    const result = checkRateLimit(id2, config);
    expect(result.allowed).toBe(true); // Different user, not rate limited
  });

  it("counts requests correctly", () => {
    const id = `test-${Date.now()}-count`;
    const config = { maxRequests: 5, windowMs: 60000 };

    for (let i = 0; i < 5; i++) {
      const result = checkRateLimit(id, config);
      expect(result.allowed).toBe(true);
    }

    const blocked = checkRateLimit(id, config);
    expect(blocked.allowed).toBe(false);
  });
});
