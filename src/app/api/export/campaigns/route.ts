// ─── CSV/JSON Export API ──────────────────────────────────────────
// GET /api/export/campaigns — Export campaign data as CSV or JSON
// GET /api/export/insights  — Export latest AI insight report

import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import { getCampaigns } from "@/lib/db";
import {
  enforceRateLimit,
  errorResponse,
  logError,
} from "@/lib/api-security";

export async function GET(request: Request) {
  const rateLimited = enforceRateLimit(request, {
    maxRequests: 10,
    windowMs: 60000,
    prefix: "export",
  });
  if (rateLimited) return rateLimited;

  try {
    const user = await getAuthenticatedUser();
    if (!user) return errorResponse(401, "Unauthorized");

    const url = new URL(request.url);
    const format = url.searchParams.get("format") || "csv";

    const campaigns = await getCampaigns(user.id);

    if (format === "json") {
      return NextResponse.json(campaigns, {
        headers: {
          "Content-Disposition": `attachment; filename="adpilot-campaigns-${Date.now()}.json"`,
          "Cache-Control": "no-store",
        },
      });
    }

    // CSV format
    const headers = [
      "Name",
      "Status",
      "Health Score",
      "Spend (30d)",
      "Conversions (30d)",
      "ROAS",
      "CTR %",
      "CPC",
      "Impressions",
      "Clicks",
    ];

    const rows = campaigns.map((c) =>
      [
        `"${c.name}"`,
        c.status,
        c.healthScore,
        c.spend30d,
        c.conversions30d,
        c.roas,
        c.ctr,
        c.cpc,
        c.impressions,
        c.clicks,
      ].join(",")
    );

    const csv = [headers.join(","), ...rows].join("\n");

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="adpilot-campaigns-${Date.now()}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    logError("/api/export/campaigns", error);
    return errorResponse(500, "Export failed");
  }
}
