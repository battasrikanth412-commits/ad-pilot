// ─── Google Ads Write-Back Actions ─────────────────────────────────
// Mutate Google Ads account: pause keywords, adjust bids, add negatives.
// These are the "Apply Fix" actions from the optimization system.

import { getCustomer } from "./client";
import prisma from "../prisma";

/**
 * Pause a keyword in Google Ads.
 * Called when user applies a "keyword_pause" optimization.
 */
export async function pauseKeyword(
  accountId: string,
  keywordId: string
) {
  const account = await prisma.googleAdsAccount.findUnique({
    where: { id: accountId },
    select: { customerId: true, refreshToken: true },
  });

  if (!account) throw new Error("Account not found");

  const customer = await getCustomer(
    account.customerId,
    account.refreshToken
  );

  // Use the Google Ads API mutate to pause the keyword
  await customer.mutateResources([
    {
      entity: "ad_group_criterion",
      operation: "update",
      resource: {
        resource_name: `customers/${account.customerId.replace(/-/g, "")}/adGroupCriteria/${keywordId}`,
        status: "PAUSED",
      },
      update_mask: { paths: ["status"] },
    },
  ]);

  // Update local database to reflect the change
  await prisma.keyword.updateMany({
    where: { googleKeywordId: keywordId },
    data: { status: "paused" },
  });
}

/**
 * Enable a previously paused keyword in Google Ads.
 * Called when user reverts a "keyword_pause" optimization.
 */
export async function enableKeyword(
  accountId: string,
  keywordId: string
) {
  const account = await prisma.googleAdsAccount.findUnique({
    where: { id: accountId },
    select: { customerId: true, refreshToken: true },
  });

  if (!account) throw new Error("Account not found");

  const customer = await getCustomer(
    account.customerId,
    account.refreshToken
  );

  await customer.mutateResources([
    {
      entity: "ad_group_criterion",
      operation: "update",
      resource: {
        resource_name: `customers/${account.customerId.replace(/-/g, "")}/adGroupCriteria/${keywordId}`,
        status: "ENABLED",
      },
      update_mask: { paths: ["status"] },
    },
  ]);

  await prisma.keyword.updateMany({
    where: { googleKeywordId: keywordId },
    data: { status: "active" },
  });
}
