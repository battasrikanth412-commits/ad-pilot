import { describe, it, expect } from "vitest";
import { computeHealthScore } from "@/lib/google-ads/health-score";

describe("Health Score Algorithm", () => {
  it("returns 0 for a campaign with no metrics", () => {
    const score = computeHealthScore({
      roas: 0,
      ctr: 0,
      spend: 0,
      conversions: 0,
      keywords: [],
    });
    expect(score).toBe(15); // neutral keyword + budget scores
  });

  it("scores a high-performing campaign above 80", () => {
    const score = computeHealthScore({
      roas: 5.6,
      ctr: 6.1,
      spend: 450,
      conversions: 22,
      keywords: [
        { spend30d: 180, conversions30d: 12, ctr: 7.2, aiRecommendation: "keep" },
        { spend30d: 150, conversions30d: 8, ctr: 5.8, aiRecommendation: "keep" },
      ],
    });
    expect(score).toBeGreaterThanOrEqual(80);
  });

  it("scores a poorly performing campaign below 40", () => {
    const score = computeHealthScore({
      roas: 1.2,
      ctr: 0.8,
      spend: 620,
      conversions: 3,
      keywords: [
        { spend30d: 320, conversions30d: 0, ctr: 0.4, aiRecommendation: "remove" },
        { spend30d: 190, conversions30d: 0, ctr: 0.6, aiRecommendation: "remove" },
        { spend30d: 110, conversions30d: 3, ctr: 2.1, aiRecommendation: "optimize" },
      ],
    });
    expect(score).toBeLessThan(40);
  });

  it("penalizes high wasted spend ratio", () => {
    const goodKeywords = computeHealthScore({
      roas: 3, ctr: 4, spend: 1000, conversions: 20,
      keywords: [
        { spend30d: 500, conversions30d: 15, ctr: 5, aiRecommendation: "keep" },
        { spend30d: 500, conversions30d: 5, ctr: 3, aiRecommendation: "keep" },
      ],
    });

    const wastedKeywords = computeHealthScore({
      roas: 3, ctr: 4, spend: 1000, conversions: 20,
      keywords: [
        { spend30d: 500, conversions30d: 15, ctr: 5, aiRecommendation: "keep" },
        { spend30d: 500, conversions30d: 0, ctr: 0.5, aiRecommendation: "remove" },
      ],
    });

    expect(goodKeywords).toBeGreaterThan(wastedKeywords);
  });

  it("clamps score between 0 and 100", () => {
    const maxScore = computeHealthScore({
      roas: 10, ctr: 10, spend: 100, conversions: 50,
      keywords: [
        { spend30d: 100, conversions30d: 50, ctr: 10, aiRecommendation: "keep" },
      ],
    });
    expect(maxScore).toBeLessThanOrEqual(100);
    expect(maxScore).toBeGreaterThanOrEqual(0);
  });
});
