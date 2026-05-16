import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clean existing data
  await prisma.insightReport.deleteMany();
  await prisma.optimization.deleteMany();
  await prisma.keyword.deleteMany();
  await prisma.campaign.deleteMany();
  await prisma.googleAdsAccount.deleteMany();
  await prisma.user.deleteMany();

  // ─── Create User ────────────────────────────────────────────────
  const user = await prisma.user.create({
    data: {
      clerkId: "user_demo_sarah",
      email: "sarah@mitchellbusiness.com",
      name: "Sarah Mitchell",
      company: "Mitchell Dental Group",
      plan: "growth",
    },
  });

  console.log("✓ Created user:", user.name);

  // ─── Create Google Ads Account ──────────────────────────────────
  const adsAccount = await prisma.googleAdsAccount.create({
    data: {
      userId: user.id,
      customerId: "123-456-1234",
      accountName: "Mitchell Dental Group",
      refreshToken: "encrypted_refresh_token_placeholder",
      isActive: true,
      lastSyncedAt: new Date(),
    },
  });

  console.log("✓ Created Google Ads account:", adsAccount.accountName);

  // ─── Create Campaigns ──────────────────────────────────────────
  const campaignsData = [
    {
      googleCampId: "gcamp-001",
      name: "Dental Implants — NYC",
      status: "active",
      healthScore: 87,
      spend30d: 2450,
      conversions30d: 34,
      roas: 4.2,
      ctr: 4.8,
      cpc: 3.21,
      impressions: 52400,
      clicks: 2515,
    },
    {
      googleCampId: "gcamp-002",
      name: "Emergency Plumbing — Chicago",
      status: "active",
      healthScore: 72,
      spend30d: 1890,
      conversions30d: 28,
      roas: 3.8,
      ctr: 3.2,
      cpc: 4.56,
      impressions: 38200,
      clicks: 1222,
    },
    {
      googleCampId: "gcamp-003",
      name: "Organic Dog Food — Brand",
      status: "active",
      healthScore: 45,
      spend30d: 980,
      conversions30d: 15,
      roas: 2.1,
      ctr: 1.8,
      cpc: 2.89,
      impressions: 28900,
      clicks: 520,
    },
    {
      googleCampId: "gcamp-004",
      name: "Tax Prep Services — Spring",
      status: "paused",
      healthScore: 32,
      spend30d: 620,
      conversions30d: 8,
      roas: 1.5,
      ctr: 1.2,
      cpc: 5.12,
      impressions: 15600,
      clicks: 187,
    },
    {
      googleCampId: "gcamp-005",
      name: "Yoga Classes — Downtown",
      status: "active",
      healthScore: 93,
      spend30d: 450,
      conversions30d: 22,
      roas: 5.6,
      ctr: 6.1,
      cpc: 1.45,
      impressions: 18300,
      clicks: 1116,
    },
  ];

  const campaigns = [];
  for (const data of campaignsData) {
    const campaign = await prisma.campaign.create({
      data: {
        accountId: adsAccount.id,
        ...data,
        lastSyncedAt: new Date(),
      },
    });
    campaigns.push(campaign);
  }

  console.log(`✓ Created ${campaigns.length} campaigns`);

  // ─── Create Keywords ────────────────────────────────────────────
  const keywordsData = [
    // Campaign 1: Dental Implants
    {
      campaignIndex: 0,
      googleKeywordId: "gkw-001",
      text: "dental implants near me",
      matchType: "phrase",
      spend30d: 680,
      conversions30d: 12,
      ctr: 5.4,
      cpc: 3.15,
      impressions: 12600,
      clicks: 680,
      aiRecommendation: "keep",
      recommendationReason:
        "Strong performer — generating conversions at $56.67 CPA, well below average.",
    },
    {
      campaignIndex: 0,
      googleKeywordId: "gkw-002",
      text: "free dental advice",
      matchType: "broad",
      spend30d: 420,
      conversions30d: 0,
      ctr: 0.8,
      cpc: 2.80,
      impressions: 15000,
      clicks: 120,
      aiRecommendation: "remove",
      recommendationReason:
        "Zero conversions in 30 days. People searching for free advice aren't booking appointments. Wasting $420/month.",
    },
    {
      campaignIndex: 0,
      googleKeywordId: "gkw-003",
      text: "best dentist nyc",
      matchType: "exact",
      spend30d: 350,
      conversions30d: 8,
      ctr: 4.2,
      cpc: 3.89,
      impressions: 8300,
      clicks: 349,
      aiRecommendation: "optimize",
      recommendationReason:
        "Good performer but CPC is 15% higher than similar keywords. Reducing bid by $0.50 could save $105/month.",
    },
    {
      campaignIndex: 0,
      googleKeywordId: "gkw-004",
      text: "dental implant cost",
      matchType: "phrase",
      spend30d: 290,
      conversions30d: 5,
      ctr: 3.1,
      cpc: 3.22,
      impressions: 9000,
      clicks: 279,
      aiRecommendation: "keep",
      recommendationReason:
        "Research-intent keyword with solid conversion rate. Users comparing costs often book consultations.",
    },
    {
      campaignIndex: 0,
      googleKeywordId: "gkw-005",
      text: "teeth whitening deals",
      matchType: "broad",
      spend30d: 380,
      conversions30d: 1,
      ctr: 1.1,
      cpc: 2.53,
      impressions: 13700,
      clicks: 151,
      aiRecommendation: "pause",
      recommendationReason:
        "Misaligned intent — your campaign is about implants, not whitening. This keyword drains $380/month for almost nothing.",
    },
    // Campaign 2: Emergency Plumbing
    {
      campaignIndex: 1,
      googleKeywordId: "gkw-006",
      text: "emergency plumber near me",
      matchType: "exact",
      spend30d: 520,
      conversions30d: 14,
      ctr: 6.2,
      cpc: 4.33,
      impressions: 8400,
      clicks: 521,
      aiRecommendation: "keep",
      recommendationReason:
        "Top converter — emergency searches have high intent. Keep and consider increasing bid during peak hours.",
    },
    {
      campaignIndex: 1,
      googleKeywordId: "gkw-007",
      text: "how to fix a leaky faucet",
      matchType: "broad",
      spend30d: 310,
      conversions30d: 0,
      ctr: 0.5,
      cpc: 3.10,
      impressions: 20000,
      clicks: 100,
      aiRecommendation: "remove",
      recommendationReason:
        "DIY searchers — they want to fix it themselves, not hire a plumber. Pure waste at $310/month.",
    },
    {
      campaignIndex: 1,
      googleKeywordId: "gkw-008",
      text: "24 hour plumber chicago",
      matchType: "phrase",
      spend30d: 440,
      conversions30d: 10,
      ctr: 5.1,
      cpc: 4.89,
      impressions: 8600,
      clicks: 439,
      aiRecommendation: "optimize",
      recommendationReason:
        "High intent keyword performing well. Consider switching to exact match to reduce irrelevant clicks and save ~$80/mo.",
    },
    // Campaign 3: Organic Dog Food
    {
      campaignIndex: 2,
      googleKeywordId: "gkw-009",
      text: "organic dog food delivery",
      matchType: "phrase",
      spend30d: 290,
      conversions30d: 8,
      ctr: 3.4,
      cpc: 2.64,
      impressions: 8500,
      clicks: 289,
      aiRecommendation: "keep",
      recommendationReason:
        "Good commercial intent with steady conversions. Consider adding 'subscription' as a related keyword.",
    },
    {
      campaignIndex: 2,
      googleKeywordId: "gkw-010",
      text: "dog food reviews",
      matchType: "broad",
      spend30d: 240,
      conversions30d: 1,
      ctr: 0.9,
      cpc: 2.40,
      impressions: 26700,
      clicks: 240,
      aiRecommendation: "pause",
      recommendationReason:
        "Review seekers rarely buy immediately. This is top-of-funnel traffic burning $240/month with minimal return.",
    },
    {
      campaignIndex: 2,
      googleKeywordId: "gkw-011",
      text: "cheap dog food bulk",
      matchType: "broad",
      spend30d: 180,
      conversions30d: 0,
      ctr: 0.6,
      cpc: 1.80,
      impressions: 30000,
      clicks: 180,
      aiRecommendation: "remove",
      recommendationReason:
        "Wrong audience — 'cheap' buyers aren't looking for premium organic. Negative-keyword this immediately.",
    },
    // Campaign 4: Tax Prep
    {
      campaignIndex: 3,
      googleKeywordId: "gkw-012",
      text: "tax prep near me",
      matchType: "phrase",
      spend30d: 320,
      conversions30d: 5,
      ctr: 2.1,
      cpc: 5.33,
      impressions: 7600,
      clicks: 160,
      aiRecommendation: "optimize",
      recommendationReason:
        "CPC is 20% above market rate. Lowering bid to $4.25 would save ~$65/mo while maintaining position.",
    },
    {
      campaignIndex: 3,
      googleKeywordId: "gkw-013",
      text: "free tax filing",
      matchType: "broad",
      spend30d: 190,
      conversions30d: 0,
      ctr: 0.4,
      cpc: 4.75,
      impressions: 47500,
      clicks: 190,
      aiRecommendation: "remove",
      recommendationReason:
        "Users looking for free services will never pay for yours. Wasting $190/mo on irrelevant traffic.",
    },
    // Campaign 5: Yoga Classes
    {
      campaignIndex: 4,
      googleKeywordId: "gkw-014",
      text: "yoga classes downtown",
      matchType: "exact",
      spend30d: 180,
      conversions30d: 12,
      ctr: 7.2,
      cpc: 1.20,
      impressions: 2500,
      clicks: 180,
      aiRecommendation: "keep",
      recommendationReason:
        "Your best performer — $15 CPA with 7.2% CTR. Consider increasing budget for this keyword.",
    },
    {
      campaignIndex: 4,
      googleKeywordId: "gkw-015",
      text: "beginner yoga near me",
      matchType: "phrase",
      spend30d: 150,
      conversions30d: 8,
      ctr: 5.8,
      cpc: 1.50,
      impressions: 2586,
      clicks: 150,
      aiRecommendation: "keep",
      recommendationReason:
        "Strong performer targeting beginners — high intent, low CPC. Great for new student acquisition.",
    },
  ];

  for (const data of keywordsData) {
    const { campaignIndex, ...keywordData } = data;
    await prisma.keyword.create({
      data: {
        campaignId: campaigns[campaignIndex].id,
        ...keywordData,
        lastSyncedAt: new Date(),
      },
    });
  }

  console.log(`✓ Created ${keywordsData.length} keywords`);

  // ─── Create Optimizations ──────────────────────────────────────
  const optimizationsData = [
    {
      type: "keyword_pause",
      action: "Paused keyword 'free dental consultation online'",
      target: "Dental Implants — NYC",
      savings: 280,
      status: "applied",
      appliedAt: new Date("2024-01-15T10:30:00Z"),
    },
    {
      type: "negative_keyword",
      action: "Added 'DIY' as negative keyword",
      target: "Emergency Plumbing — Chicago",
      savings: 165,
      status: "applied",
      appliedAt: new Date("2024-01-14T15:45:00Z"),
    },
    {
      type: "bid_adjust",
      action: "Reduced bid on 'best dentist' from $4.50 to $3.80",
      target: "Dental Implants — NYC",
      savings: 95,
      status: "applied",
      appliedAt: new Date("2024-01-13T09:15:00Z"),
    },
    {
      type: "budget_realloc",
      action: "Moved $200/mo budget from Tax Prep to Yoga Classes",
      target: "Multiple campaigns",
      savings: 320,
      status: "applied",
      appliedAt: new Date("2024-01-12T14:00:00Z"),
    },
    {
      type: "keyword_pause",
      action: "Pause keyword 'cheap dog food bulk'",
      target: "Organic Dog Food — Brand",
      savings: 180,
      status: "pending",
      appliedAt: null,
    },
    {
      type: "negative_keyword",
      action: "Add 'free' as negative keyword across all campaigns",
      target: "All Campaigns",
      savings: 420,
      status: "pending",
      appliedAt: null,
    },
    {
      type: "bid_adjust",
      action: "Lower bid on 'tax prep near me' from $5.33 to $4.25",
      target: "Tax Prep Services — Spring",
      savings: 65,
      status: "pending",
      appliedAt: null,
    },
  ];

  for (const data of optimizationsData) {
    await prisma.optimization.create({
      data: {
        userId: user.id,
        ...data,
      },
    });
  }

  console.log(`✓ Created ${optimizationsData.length} optimizations`);

  // ─── Create Insight Report ──────────────────────────────────────
  await prisma.insightReport.create({
    data: {
      userId: user.id,
      summary:
        "Your campaigns spent $6,390 in the last 30 days. We identified $1,530 in wasted spend across 5 keywords and found 3 optimization opportunities that could save you $890/month. Your top campaign 'Yoga Classes' has a health score of 93 and is generating the best ROAS at 5.6x.",
      wastedEstimate: 1530,
      savingsOpportunity: 890,
      insights: JSON.stringify([
        {
          category: "Wasted Keywords",
          title: "5 keywords burning money with zero returns",
          description:
            "Keywords like 'free dental advice' and 'how to fix a leaky faucet' are attracting people who will never become customers. These keywords cost you $1,530 last month with zero conversions.",
          impact: "high",
          savingsEstimate: 1530,
        },
        {
          category: "Budget Mismatch",
          title: "Low-performing campaign getting too much budget",
          description:
            "Your Tax Prep campaign has a health score of 32 and a ROAS of 1.5x, but it's still receiving $620/month. Moving this budget to your Yoga Classes campaign (93 health score, 5.6x ROAS) would dramatically improve overall returns.",
          impact: "high",
          savingsEstimate: 320,
        },
        {
          category: "Bid Optimization",
          title: "3 keywords with above-market CPCs",
          description:
            "You're overpaying for clicks on 'best dentist nyc', 'emergency plumber chicago', and 'tax prep near me'. Adjusting bids to market rate could save $105–$210/month without losing traffic.",
          impact: "medium",
          savingsEstimate: 155,
        },
        {
          category: "Match Type Issue",
          title: "Broad match keywords wasting 40% of spend",
          description:
            "6 out of 10 of your worst-performing keywords use broad match, which means Google shows your ads for loosely related searches. Switching to phrase or exact match would tighten targeting.",
          impact: "medium",
          savingsEstimate: 420,
        },
        {
          category: "Quick Win",
          title: "Add 8 negative keywords to block irrelevant traffic",
          description:
            "Adding 'free', 'DIY', 'cheap', 'how to', 'review', 'reddit', 'salary', and 'jobs' as negative keywords would block an estimated 2,400 irrelevant clicks/month.",
          impact: "high",
          savingsEstimate: 680,
        },
      ]),
    },
  });

  console.log("✓ Created insight report");
  console.log("\n🎉 Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
