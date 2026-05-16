// ─── Cron: Sync All Accounts ──────────────────────────────────────
// GET /api/cron/sync
// Called by Vercel Cron every 6 hours to sync all active Google Ads accounts.

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { syncAccount } from "@/lib/google-ads/sync";

export async function GET(request: Request) {
  // Verify the request is from Vercel Cron
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const accounts = await prisma.googleAdsAccount.findMany({
    where: { isActive: true },
    select: { id: true, accountName: true },
  });

  const results = [];
  for (const account of accounts) {
    try {
      const result = await syncAccount(account.id);
      results.push({ ...result, status: "success" });
    } catch (error) {
      results.push({
        accountId: account.id,
        name: account.accountName,
        status: "error",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  return NextResponse.json({
    synced: results.filter((r) => r.status === "success").length,
    failed: results.filter((r) => r.status === "error").length,
    total: accounts.length,
    results,
  });
}
