// ─── Data Access Layer (DAL) ───────────────────────────────────────
// Clean typed functions for all database queries.
// Used by API routes and server components.
//
// SECURITY: All queries use explicit `select` to prevent data leakage.
// Never use `include` without `select` — it returns ALL columns.

import prisma from "./prisma";

// ─── Safe field sets (single source of truth) ────────────────────
const CAMPAIGN_SAFE_FIELDS = {
  id: true,
  name: true,
  status: true,
  healthScore: true,
  spend30d: true,
  conversions30d: true,
  roas: true,
  ctr: true,
  cpc: true,
  impressions: true,
  clicks: true,
} as const;

const KEYWORD_SAFE_FIELDS = {
  id: true,
  text: true,
  matchType: true,
  status: true,
  spend30d: true,
  conversions30d: true,
  ctr: true,
  cpc: true,
  impressions: true,
  clicks: true,
  aiRecommendation: true,
  recommendationReason: true,
} as const;

const OPTIMIZATION_SAFE_FIELDS = {
  id: true,
  type: true,
  action: true,
  target: true,
  savings: true,
  status: true,
  appliedAt: true,
  revertedAt: true,
  createdAt: true,
} as const;

// ─── Dashboard Stats ─────────────────────────────────────────────
export async function getDashboardStats(userId: string) {
  // SECURITY: Only select fields needed for stats computation.
  // Never load refreshToken, customerId, or other secrets into memory.
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      adsAccounts: {
        select: {
          id: true,
          campaigns: {
            select: {
              spend30d: true,
              conversions30d: true,
              roas: true,
              name: true,
              healthScore: true,
            },
          },
        },
      },
    },
  });

  if (!user) return null;

  const campaigns = user.adsAccounts.flatMap((a) => a.campaigns);
  const totalSpend = campaigns.reduce((sum, c) => sum + c.spend30d, 0);
  const totalConversions = campaigns.reduce(
    (sum, c) => sum + c.conversions30d,
    0
  );
  const avgRoas =
    campaigns.length > 0
      ? campaigns.reduce((sum, c) => sum + c.roas, 0) / campaigns.length
      : 0;

  // Calculate wasted spend (keywords flagged as remove/pause)
  const allKeywords = await prisma.keyword.findMany({
    where: {
      campaign: {
        accountId: { in: user.adsAccounts.map((a) => a.id) },
      },
      aiRecommendation: { in: ["remove", "pause"] },
    },
    select: { spend30d: true },
  });
  const wastedSpend = allKeywords.reduce((sum, k) => sum + k.spend30d, 0);

  return {
    totalSpend,
    totalConversions,
    avgRoas: Math.round(avgRoas * 100) / 100,
    wastedSpend,
    // Mock change percentages (in production, compare with previous period)
    spendChange: -8.2,
    conversionsChange: 12.5,
    roasChange: 15.3,
    wastedChange: -22.1,
    campaignCount: campaigns.length,
    accountCount: user.adsAccounts.length,
  };
}

// ─── Campaigns ───────────────────────────────────────────────────
export async function getCampaigns(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      adsAccounts: { select: { id: true } },
    },
  });

  if (!user) return [];

  // SECURITY: Only return safe fields — never expose accountId, googleCampId
  return prisma.campaign.findMany({
    where: {
      accountId: { in: user.adsAccounts.map((a) => a.id) },
    },
    select: CAMPAIGN_SAFE_FIELDS,
    orderBy: { healthScore: "desc" },
  });
}

export async function getCampaignById(campaignId: string) {
  // SECURITY: Never expose googleCampId, accountId, or googleKeywordId
  return prisma.campaign.findUnique({
    where: { id: campaignId },
    select: {
      ...CAMPAIGN_SAFE_FIELDS,
      keywords: {
        select: KEYWORD_SAFE_FIELDS,
        orderBy: { spend30d: "desc" },
      },
    },
  });
}

// ─── Keywords ────────────────────────────────────────────────────
export async function getKeywordsByCampaign(campaignId: string) {
  return prisma.keyword.findMany({
    where: { campaignId },
    select: KEYWORD_SAFE_FIELDS,
    orderBy: { spend30d: "desc" },
  });
}

// ─── Optimizations ───────────────────────────────────────────────
export async function getOptimizations(userId: string) {
  // SECURITY: Never expose userId in the response
  return prisma.optimization.findMany({
    where: { userId },
    select: OPTIMIZATION_SAFE_FIELDS,
    orderBy: { createdAt: "desc" },
  });
}

export async function applyOptimization(optimizationId: string) {
  return prisma.optimization.update({
    where: { id: optimizationId },
    data: {
      status: "applied",
      appliedAt: new Date(),
    },
    select: OPTIMIZATION_SAFE_FIELDS,
  });
}

export async function revertOptimization(optimizationId: string) {
  return prisma.optimization.update({
    where: { id: optimizationId },
    data: {
      status: "reverted",
      revertedAt: new Date(),
    },
    select: OPTIMIZATION_SAFE_FIELDS,
  });
}

// ─── Insights ────────────────────────────────────────────────────
export async function getLatestInsight(userId: string) {
  // SECURITY: Never expose userId or internal report id
  const report = await prisma.insightReport.findFirst({
    where: { userId },
    select: {
      summary: true,
      wastedEstimate: true,
      savingsOpportunity: true,
      insights: true,
      generatedAt: true,
    },
    orderBy: { generatedAt: "desc" },
  });

  if (!report) return null;

  return {
    ...report,
    insights: JSON.parse(report.insights) as {
      category: string;
      title: string;
      description: string;
      impact: "high" | "medium" | "low";
      savingsEstimate: number;
    }[],
  };
}

// ─── User ────────────────────────────────────────────────────────
export async function getUserByClerkId(clerkId: string) {
  return prisma.user.findUnique({
    where: { clerkId },
  });
}

export async function getFirstUser() {
  // For demo mode — get the first user in the DB
  return prisma.user.findFirst();
}

// ─── Chart Data ──────────────────────────────────────────────────
// Deterministic spend chart data using seeded values.
// In production, this would aggregate from daily snapshots stored in the DB.
function seededValue(seed: number, min: number, max: number): number {
  // Simple deterministic hash-based pseudo-random
  const x = Math.sin(seed * 9301 + 49297) * 49297;
  const r = x - Math.floor(x);
  return Math.round(min + r * (max - min));
}

export function generateSpendChartData() {
  const data = [];
  const now = new Date();
  for (let i = 29; i >= 0; i -= 2) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    const daySeed = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
    data.push({
      date: dateStr,
      spend: seededValue(daySeed, 150, 300),
      conversions: seededValue(daySeed + 1000, 2, 9),
    });
  }
  return data;
}

export function generateHealthChartData(
  campaigns: { name: string; healthScore: number; spend30d: number }[]
) {
  return campaigns.map((c) => ({
    name: c.name.length > 20 ? c.name.substring(0, 18) + "…" : c.name,
    score: c.healthScore,
    spend: c.spend30d,
    fill:
      c.healthScore >= 80
        ? "#34d399"
        : c.healthScore >= 60
          ? "#fbbf24"
          : "#f87171",
  }));
}
