// ─── Campaign Health Score Algorithm ───────────────────────────────
// Computes a 0-100 health score for a campaign based on multiple
// performance signals. Higher = better performing campaign.

interface HealthScoreInput {
  roas: number;
  ctr: number;
  spend: number;
  conversions: number;
  keywords: {
    spend30d: number;
    conversions30d: number;
    ctr: number;
    aiRecommendation: string | null;
  }[];
}

/**
 * Compute a health score (0-100) from campaign metrics.
 *
 * Scoring breakdown:
 *   - ROAS efficiency (0-30 points)
 *   - CTR performance (0-20 points)
 *   - Conversion rate (0-20 points)
 *   - Keyword health (0-20 points)
 *   - Budget efficiency (0-10 points)
 */
export function computeHealthScore(input: HealthScoreInput): number {
  let score = 0;

  // ── ROAS Score (0-30 pts) ──
  // Industry average ROAS is ~2x. 4x+ is excellent.
  if (input.roas >= 5) score += 30;
  else if (input.roas >= 4) score += 25;
  else if (input.roas >= 3) score += 20;
  else if (input.roas >= 2) score += 15;
  else if (input.roas >= 1) score += 8;
  else score += 0;

  // ── CTR Score (0-20 pts) ──
  // Google Ads average CTR is ~3.17% for search.
  if (input.ctr >= 6) score += 20;
  else if (input.ctr >= 4) score += 16;
  else if (input.ctr >= 3) score += 12;
  else if (input.ctr >= 2) score += 8;
  else if (input.ctr >= 1) score += 4;
  else score += 0;

  // ── Conversion Rate Score (0-20 pts) ──
  // Based on conversions per dollar spent
  const convRate = input.spend > 0 ? input.conversions / input.spend : 0;
  if (convRate >= 0.02) score += 20;     // 2+ conversions per $100
  else if (convRate >= 0.01) score += 15; // 1+ conversion per $100
  else if (convRate >= 0.005) score += 10;
  else if (convRate >= 0.002) score += 5;
  else score += 0;

  // ── Keyword Health (0-20 pts) ──
  // Based on ratio of healthy keywords to problematic ones
  if (input.keywords.length > 0) {
    const healthy = input.keywords.filter(
      (k) => k.aiRecommendation === "keep" || k.aiRecommendation === null
    ).length;
    const ratio = healthy / input.keywords.length;
    score += Math.round(ratio * 20);
  } else {
    score += 10; // No keywords analyzed yet — neutral
  }

  // ── Budget Efficiency (0-10 pts) ──
  // Penalize if >30% of spend goes to low-performing keywords
  if (input.keywords.length > 0) {
    const totalSpend = input.keywords.reduce(
      (sum, k) => sum + k.spend30d,
      0
    );
    const wastedSpend = input.keywords
      .filter(
        (k) =>
          k.aiRecommendation === "remove" || k.aiRecommendation === "pause"
      )
      .reduce((sum, k) => sum + k.spend30d, 0);

    const wasteRatio = totalSpend > 0 ? wastedSpend / totalSpend : 0;

    if (wasteRatio <= 0.1) score += 10;
    else if (wasteRatio <= 0.2) score += 7;
    else if (wasteRatio <= 0.3) score += 4;
    else score += 0;
  } else {
    score += 5; // Neutral
  }

  return Math.min(100, Math.max(0, score));
}
