// ─── AI Analysis Engine ───────────────────────────────────────────
// Generates AI-powered insights from campaign and keyword data.
// Uses OpenAI or Anthropic to produce plain-English recommendations.

import prisma from "../prisma";

// ─── AI Provider Abstraction ─────────────────────────────────────

interface AiResponse {
  text: string;
}

async function callAI(prompt: string): Promise<AiResponse> {
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (anthropicKey) {
    return callClaude(prompt, anthropicKey);
  }
  if (openaiKey) {
    return callOpenAI(prompt, openaiKey);
  }

  // Fallback: generate rule-based insights without AI
  return { text: generateRuleBasedInsights(prompt) };
}

async function callClaude(prompt: string, apiKey: string): Promise<AiResponse> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) throw new Error(`Claude API error: ${res.status}`);
  const data = await res.json();
  return { text: data.content?.[0]?.text || "" };
}

async function callOpenAI(prompt: string, apiKey: string): Promise<AiResponse> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are an expert Google Ads analyst. You analyze campaign data and provide actionable optimization recommendations in plain English for small business owners. Always respond with valid JSON.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
      response_format: { type: "json_object" },
    }),
  });

  if (!res.ok) throw new Error(`OpenAI API error: ${res.status}`);
  const data = await res.json();
  return { text: data.choices?.[0]?.message?.content || "" };
}

// ─── Prompt Builder ──────────────────────────────────────────────

function buildAnalysisPrompt(data: {
  campaigns: {
    name: string;
    status: string;
    spend30d: number;
    conversions30d: number;
    roas: number;
    ctr: number;
    healthScore: number;
  }[];
  keywords: {
    text: string;
    campaignName: string;
    matchType: string;
    spend30d: number;
    conversions30d: number;
    ctr: number;
  }[];
  totalSpend: number;
}): string {
  return `Analyze this Google Ads account data and identify optimization opportunities.

ACCOUNT SUMMARY:
- Total 30-day spend: $${data.totalSpend.toLocaleString()}
- Campaigns: ${data.campaigns.length}

CAMPAIGNS:
${data.campaigns
  .map(
    (c) =>
      `  • ${c.name} [${c.status}] — Spend: $${c.spend30d}, Conversions: ${c.conversions30d}, ROAS: ${c.roas}x, CTR: ${c.ctr}%, Health: ${c.healthScore}/100`
  )
  .join("\n")}

TOP KEYWORDS BY SPEND:
${data.keywords
  .slice(0, 20)
  .map(
    (k) =>
      `  • "${k.text}" [${k.matchType}] in "${k.campaignName}" — Spend: $${k.spend30d}, Conversions: ${k.conversions30d}, CTR: ${k.ctr}%`
  )
  .join("\n")}

Respond with JSON in this exact format:
{
  "summary": "2-3 sentence executive summary of account health",
  "wastedEstimate": <number: estimated monthly wasted spend in dollars>,
  "savingsOpportunity": <number: estimated monthly savings if all recommendations applied>,
  "insights": [
    {
      "category": "Wasted Keywords|Budget Mismatch|Bid Optimization|Match Type Issue|Quick Win",
      "title": "short action-oriented title",
      "description": "2-3 sentences explaining the issue in plain English",
      "impact": "high|medium|low",
      "savingsEstimate": <number>
    }
  ],
  "keywordRecommendations": [
    {
      "keyword": "keyword text",
      "recommendation": "keep|pause|optimize|remove",
      "reason": "1 sentence explanation"
    }
  ]
}`;
}

// ─── Rule-Based Fallback ─────────────────────────────────────────
// Used when no AI API key is configured.

function generateRuleBasedInsights(prompt: string): string {
  // Parse basic data from the prompt to generate rule-based insights
  const insights = [];
  let wastedEstimate = 0;

  // Extract keyword data from prompt using regex
  const keywordLines = prompt.match(/• "(.+?)" \[(.+?)\].*Spend: \$(\d+(?:\.\d+)?), Conversions: (\d+), CTR: ([\d.]+)%/g) || [];

  for (const line of keywordLines) {
    const match = line.match(/• "(.+?)" \[(.+?)\].*?in "(.+?)".*Spend: \$(\d+(?:\.\d+)?), Conversions: (\d+), CTR: ([\d.]+)%/);
    if (!match) continue;

    const [, keyword, matchType, , spendStr, convStr, ctrStr] = match;
    const spend = parseFloat(spendStr);
    const conversions = parseInt(convStr);
    const ctr = parseFloat(ctrStr);

    if (conversions === 0 && spend > 100) {
      wastedEstimate += spend;
      insights.push({
        category: "Wasted Keywords",
        title: `"${keyword}" has zero conversions`,
        description: `This keyword spent $${spend} in 30 days with zero conversions. It's attracting clicks that never convert.`,
        impact: "high",
        savingsEstimate: spend,
      });
    } else if (ctr < 1 && spend > 50) {
      insights.push({
        category: "Match Type Issue",
        title: `"${keyword}" has very low CTR (${ctr}%)`,
        description: `A CTR below 1% usually means the keyword is too broad. Consider switching from ${matchType} to exact or phrase match.`,
        impact: "medium",
        savingsEstimate: Math.round(spend * 0.3),
      });
    }
  }

  const savingsOpportunity = insights.reduce((sum, i) => sum + i.savingsEstimate, 0);

  return JSON.stringify({
    summary: `Analysis identified ${insights.length} optimization opportunities with an estimated $${savingsOpportunity} in monthly savings.`,
    wastedEstimate,
    savingsOpportunity,
    insights: insights.slice(0, 5),
    keywordRecommendations: [],
  });
}

// ─── Main Analysis Pipeline ──────────────────────────────────────

/**
 * Run AI analysis on a user's account data and save results.
 */
export async function analyzeUserAccount(userId: string) {
  // Gather data
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      adsAccounts: {
        select: {
          campaigns: {
            select: {
              name: true,
              status: true,
              spend30d: true,
              conversions30d: true,
              roas: true,
              ctr: true,
              healthScore: true,
              keywords: {
                select: {
                  text: true,
                  matchType: true,
                  spend30d: true,
                  conversions30d: true,
                  ctr: true,
                },
                orderBy: { spend30d: "desc" },
                take: 30,
              },
            },
          },
        },
      },
    },
  });

  if (!user) throw new Error("User not found");

  const campaigns = user.adsAccounts.flatMap((a) => a.campaigns);
  const totalSpend = campaigns.reduce((sum, c) => sum + c.spend30d, 0);
  const keywords = campaigns.flatMap((c) =>
    c.keywords.map((k) => ({ ...k, campaignName: c.name }))
  );

  // Build prompt and call AI
  const prompt = buildAnalysisPrompt({ campaigns, keywords, totalSpend });
  const response = await callAI(prompt);

  // Parse AI response
  let parsed;
  try {
    parsed = JSON.parse(response.text);
  } catch {
    throw new Error("Failed to parse AI response");
  }

  // Save insight report
  const report = await prisma.insightReport.create({
    data: {
      userId,
      summary: parsed.summary || "Analysis complete.",
      wastedEstimate: parsed.wastedEstimate || 0,
      savingsOpportunity: parsed.savingsOpportunity || 0,
      insights: JSON.stringify(parsed.insights || []),
    },
  });

  // Apply keyword recommendations to the database
  if (parsed.keywordRecommendations) {
    for (const rec of parsed.keywordRecommendations) {
      await prisma.keyword.updateMany({
        where: { text: rec.keyword },
        data: {
          aiRecommendation: rec.recommendation,
          recommendationReason: rec.reason,
        },
      });
    }
  }

  return report;
}
