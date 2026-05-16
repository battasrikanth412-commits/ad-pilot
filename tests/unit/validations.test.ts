import { describe, it, expect } from "vitest";
import {
  optimizationActionSchema,
  userUpdateSchema,
  campaignIdSchema,
  validateBody,
} from "@/lib/validations";

describe("Validation Schemas", () => {
  describe("optimizationActionSchema", () => {
    it("accepts valid apply action", () => {
      const result = optimizationActionSchema.safeParse({
        id: "opt_123",
        action: "apply",
      });
      expect(result.success).toBe(true);
    });

    it("accepts valid revert action", () => {
      const result = optimizationActionSchema.safeParse({
        id: "opt_123",
        action: "revert",
      });
      expect(result.success).toBe(true);
    });

    it("rejects invalid action", () => {
      const result = optimizationActionSchema.safeParse({
        id: "opt_123",
        action: "delete",
      });
      expect(result.success).toBe(false);
    });

    it("rejects empty id", () => {
      const result = optimizationActionSchema.safeParse({
        id: "",
        action: "apply",
      });
      expect(result.success).toBe(false);
    });

    it("rejects unknown properties (.strict())", () => {
      const result = optimizationActionSchema.safeParse({
        id: "opt_123",
        action: "apply",
        malicious: "payload",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("userUpdateSchema", () => {
    it("accepts partial updates", () => {
      const result = userUpdateSchema.safeParse({ name: "John" });
      expect(result.success).toBe(true);
    });

    it("accepts empty object", () => {
      const result = userUpdateSchema.safeParse({});
      expect(result.success).toBe(true);
    });

    it("rejects plan field (mass assignment prevention)", () => {
      const result = userUpdateSchema.safeParse({
        name: "John",
        plan: "agency",
      });
      expect(result.success).toBe(false);
    });

    it("rejects email field (mass assignment prevention)", () => {
      const result = userUpdateSchema.safeParse({
        name: "John",
        email: "hacker@evil.com",
      });
      expect(result.success).toBe(false);
    });

    it("rejects overly long name", () => {
      const result = userUpdateSchema.safeParse({
        name: "A".repeat(101),
      });
      expect(result.success).toBe(false);
    });
  });

  describe("campaignIdSchema", () => {
    it("accepts valid campaign ID", () => {
      const result = campaignIdSchema.safeParse({ id: "cmp_abc123" });
      expect(result.success).toBe(true);
    });

    it("rejects empty ID", () => {
      const result = campaignIdSchema.safeParse({ id: "" });
      expect(result.success).toBe(false);
    });
  });

  describe("validateBody", () => {
    it("returns success with parsed data", () => {
      const result = validateBody(campaignIdSchema, { id: "test123" });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.id).toBe("test123");
      }
    });

    it("returns error for invalid data", () => {
      const result = validateBody(campaignIdSchema, { id: "" });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.error).toBe("Validation failed");
      }
    });
  });
});
