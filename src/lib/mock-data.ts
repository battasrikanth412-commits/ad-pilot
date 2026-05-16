// ─── Mock Data for Development ─────────────────────────────────────
// This file provides realistic demo data for all dashboard views.
// Will be replaced with real API calls once backend is wired.

export interface Campaign {
  id: string;
  name: string;
  status: "active" | "paused" | "ended";
  spend30d: number;
  conversions30d: number;
  roas: number;
  healthScore: number;
  ctr: number;
  cpc: number;
  impressions: number;
  clicks: number;
}

export interface Keyword {
  id: string;
  campaignId: string;
  text: string;
  matchType: "exact" | "phrase" | "broad";
  spend30d: number;
  conversions30d: number;
  ctr: number;
  status: "active" | "paused";
  aiRecommendation: "keep" | "pause" | "optimize" | "remove";
  recommendationReason: string;
}

export interface Optimization {
  id: string;
  type: "keyword_pause" | "bid_adjust" | "negative_keyword" | "budget_realloc";
  action: string;
  target: string;
  appliedAt: string;
  savings: number;
  status: "applied" | "reverted" | "pending";
}

export interface InsightData {
  id: string;
  generatedAt: string;
  summary: string;
  wastedEstimate: number;
  savingsOpportunity: number;
  insights: {
    category: string;
    title: string;
    description: string;
    impact: "high" | "medium" | "low";
    savingsEstimate: number;
  }[];
}

export const campaigns: Campaign[] = [
  {
    id: "camp-1",
    name: "Dental Implants — NYC",
    status: "active",
    spend30d: 2450,
    conversions30d: 34,
    roas: 4.2,
    healthScore: 87,
    ctr: 4.8,
    cpc: 3.21,
    impressions: 52400,
    clicks: 2515,
  },
  {
    id: "camp-2",
    name: "Emergency Plumbing — Chicago",
    status: "active",
    spend30d: 1890,
    conversions30d: 28,
    roas: 3.8,
    healthScore: 72,
    ctr: 3.2,
    cpc: 4.56,
    impressions: 38200,
    clicks: 1222,
  },
  {
    id: "camp-3",
    name: "Organic Dog Food — Brand",
    status: "active",
    spend30d: 980,
    conversions30d: 15,
    roas: 2.1,
    healthScore: 45,
    ctr: 1.8,
    cpc: 2.89,
    impressions: 28900,
    clicks: 520,
  },
  {
    id: "camp-4",
    name: "Tax Prep Services — Spring",
    status: "paused",
    spend30d: 620,
    conversions30d: 8,
    roas: 1.5,
    healthScore: 32,
    ctr: 1.2,
    cpc: 5.12,
    impressions: 15600,
    clicks: 187,
  },
  {
    id: "camp-5",
    name: "Yoga Classes — Downtown",
    status: "active",
    spend30d: 450,
    conversions30d: 22,
    roas: 5.6,
    healthScore: 93,
    ctr: 6.1,
    cpc: 1.45,
    impressions: 18300,
    clicks: 1116,
  },
];

export const keywords: Keyword[] = [
  {
    id: "kw-1",
    campaignId: "camp-1",
    text: "dental implants near me",
    matchType: "phrase",
    spend30d: 680,
    conversions30d: 12,
    ctr: 5.4,
    status: "active",
    aiRecommendation: "keep",
    recommendationReason: "Strong performer — generating conversions at $56.67 CPA, well below average.",
  },
  {
    id: "kw-2",
    campaignId: "camp-1",
    text: "free dental advice",
    matchType: "broad",
    spend30d: 420,
    conversions30d: 0,
    ctr: 0.8,
    status: "active",
    aiRecommendation: "remove",
    recommendationReason: "Zero conversions in 30 days. People searching for free advice aren't booking appointments. Wasting $420/month.",
  },
  {
    id: "kw-3",
    campaignId: "camp-1",
    text: "best dentist nyc",
    matchType: "exact",
    spend30d: 350,
    conversions30d: 8,
    ctr: 4.2,
    status: "active",
    aiRecommendation: "optimize",
    recommendationReason: "Good performer but CPC is 15% higher than similar keywords. Reducing bid by $0.50 could save $105/month.",
  },
  {
    id: "kw-4",
    campaignId: "camp-1",
    text: "dental implant cost",
    matchType: "phrase",
    spend30d: 290,
    conversions30d: 5,
    ctr: 3.1,
    status: "active",
    aiRecommendation: "keep",
    recommendationReason: "Research-intent keyword with solid conversion rate. Users comparing costs often book consultations.",
  },
  {
    id: "kw-5",
    campaignId: "camp-1",
    text: "teeth whitening deals",
    matchType: "broad",
    spend30d: 380,
    conversions30d: 1,
    ctr: 1.1,
    status: "active",
    aiRecommendation: "pause",
    recommendationReason: "Misaligned intent — your campaign is about implants, not whitening. This keyword drains $380/month for almost nothing.",
  },
  {
    id: "kw-6",
    campaignId: "camp-2",
    text: "emergency plumber near me",
    matchType: "exact",
    spend30d: 520,
    conversions30d: 14,
    ctr: 6.2,
    status: "active",
    aiRecommendation: "keep",
    recommendationReason: "Top converter — emergency searches have high intent. Keep and consider increasing bid during peak hours.",
  },
  {
    id: "kw-7",
    campaignId: "camp-2",
    text: "how to fix a leaky faucet",
    matchType: "broad",
    spend30d: 310,
    conversions30d: 0,
    ctr: 0.5,
    status: "active",
    aiRecommendation: "remove",
    recommendationReason: "DIY searchers — they want to fix it themselves, not hire a plumber. Pure waste at $310/month.",
  },
  {
    id: "kw-8",
    campaignId: "camp-3",
    text: "organic dog food delivery",
    matchType: "phrase",
    spend30d: 290,
    conversions30d: 8,
    ctr: 3.4,
    status: "active",
    aiRecommendation: "keep",
    recommendationReason: "Good commercial intent with steady conversions. Consider adding 'subscription' as a related keyword.",
  },
  {
    id: "kw-9",
    campaignId: "camp-3",
    text: "dog food reviews",
    matchType: "broad",
    spend30d: 240,
    conversions30d: 1,
    ctr: 0.9,
    status: "active",
    aiRecommendation: "pause",
    recommendationReason: "Review seekers rarely buy immediately. This is top-of-funnel traffic burning $240/month with minimal return.",
  },
  {
    id: "kw-10",
    campaignId: "camp-3",
    text: "cheap dog food bulk",
    matchType: "broad",
    spend30d: 180,
    conversions30d: 0,
    ctr: 0.6,
    status: "active",
    aiRecommendation: "remove",
    recommendationReason: "Wrong audience — 'cheap' buyers aren't looking for premium organic. Negative-keyword this immediately.",
  },
];

export const optimizations: Optimization[] = [
  {
    id: "opt-1",
    type: "keyword_pause",
    action: "Paused keyword 'free dental consultation online'",
    target: "Dental Implants — NYC",
    appliedAt: "2024-01-15T10:30:00Z",
    savings: 280,
    status: "applied",
  },
  {
    id: "opt-2",
    type: "negative_keyword",
    action: "Added 'DIY' as negative keyword",
    target: "Emergency Plumbing — Chicago",
    appliedAt: "2024-01-14T15:45:00Z",
    savings: 165,
    status: "applied",
  },
  {
    id: "opt-3",
    type: "bid_adjust",
    action: "Reduced bid on 'best dentist' from $4.50 to $3.80",
    target: "Dental Implants — NYC",
    appliedAt: "2024-01-13T09:15:00Z",
    savings: 95,
    status: "applied",
  },
  {
    id: "opt-4",
    type: "budget_realloc",
    action: "Moved $200/mo budget from Tax Prep to Yoga Classes",
    target: "Multiple campaigns",
    appliedAt: "2024-01-12T14:00:00Z",
    savings: 320,
    status: "applied",
  },
  {
    id: "opt-5",
    type: "keyword_pause",
    action: "Pause keyword 'cheap dog food bulk'",
    target: "Organic Dog Food — Brand",
    appliedAt: "2024-01-11T11:20:00Z",
    savings: 180,
    status: "pending",
  },
];

export const insightData: InsightData = {
  id: "insight-1",
  generatedAt: "2024-01-15T08:00:00Z",
  summary:
    "Your campaigns spent $6,390 in the last 30 days. We identified $1,530 in wasted spend across 5 keywords and found 3 optimization opportunities that could save you $890/month.",
  wastedEstimate: 1530,
  savingsOpportunity: 890,
  insights: [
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
  ],
};

export const spendChartData = [
  { date: "Jan 1", spend: 180, conversions: 3 },
  { date: "Jan 3", spend: 210, conversions: 4 },
  { date: "Jan 5", spend: 195, conversions: 3 },
  { date: "Jan 7", spend: 240, conversions: 5 },
  { date: "Jan 9", spend: 220, conversions: 4 },
  { date: "Jan 11", spend: 185, conversions: 2 },
  { date: "Jan 13", spend: 260, conversions: 6 },
  { date: "Jan 15", spend: 230, conversions: 5 },
  { date: "Jan 17", spend: 205, conversions: 4 },
  { date: "Jan 19", spend: 250, conversions: 7 },
  { date: "Jan 21", spend: 215, conversions: 4 },
  { date: "Jan 23", spend: 190, conversions: 3 },
  { date: "Jan 25", spend: 270, conversions: 8 },
  { date: "Jan 27", spend: 245, conversions: 6 },
  { date: "Jan 29", spend: 225, conversions: 5 },
];

export const healthChartData = [
  { name: "Dental Implants", score: 87, spend: 2450, fill: "#34d399" },
  { name: "Emergency Plumbing", score: 72, spend: 1890, fill: "#fbbf24" },
  { name: "Organic Dog Food", score: 45, spend: 980, fill: "#f87171" },
  { name: "Tax Prep Services", score: 32, spend: 620, fill: "#f87171" },
  { name: "Yoga Classes", score: 93, spend: 450, fill: "#34d399" },
];

export const overviewStats = {
  totalSpend: 6390,
  totalConversions: 107,
  avgRoas: 3.44,
  wastedSpend: 1530,
  spendChange: -8.2,
  conversionsChange: 12.5,
  roasChange: 15.3,
  wastedChange: -22.1,
};
