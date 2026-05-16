import { describe, it, expect } from "vitest";
import {
  formatCurrency,
  formatPercent,
  formatNumber,
  getHealthColor,
  getHealthBg,
} from "@/lib/utils";

describe("Utility Functions", () => {
  describe("formatCurrency", () => {
    it("formats whole numbers without decimals", () => {
      expect(formatCurrency(1500)).toBe("$1,500");
    });

    it("formats zero", () => {
      expect(formatCurrency(0)).toBe("$0");
    });

    it("formats large numbers with commas", () => {
      expect(formatCurrency(1234567)).toBe("$1,234,567");
    });
  });

  describe("formatPercent", () => {
    it("adds + for positive values", () => {
      expect(formatPercent(12.5)).toBe("+12.5%");
    });

    it("shows negative values", () => {
      expect(formatPercent(-8.2)).toBe("-8.2%");
    });

    it("handles zero", () => {
      expect(formatPercent(0)).toBe("+0.0%");
    });
  });

  describe("formatNumber", () => {
    it("formats thousands with K", () => {
      expect(formatNumber(52400)).toBe("52.4K");
    });

    it("formats millions with M", () => {
      expect(formatNumber(1500000)).toBe("1.5M");
    });

    it("returns small numbers as-is", () => {
      expect(formatNumber(999)).toBe("999");
    });
  });

  describe("getHealthColor", () => {
    it("returns green for scores >= 80", () => {
      expect(getHealthColor(93)).toContain("emerald");
    });

    it("returns amber for scores 60-79", () => {
      expect(getHealthColor(72)).toContain("amber");
    });

    it("returns red for scores < 60", () => {
      expect(getHealthColor(32)).toContain("red");
    });
  });

  describe("getHealthBg", () => {
    it("returns green bg for high scores", () => {
      expect(getHealthBg(87)).toContain("emerald");
    });

    it("returns red bg for low scores", () => {
      expect(getHealthBg(45)).toContain("red");
    });
  });
});
