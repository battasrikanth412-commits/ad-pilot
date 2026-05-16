// ─── Google Ads Sync Engine ────────────────────────────────────────
// Pulls campaign and keyword data from Google Ads API and upserts
// into the local database. Also computes health scores.
//
// Called by: scheduled cron job or manual sync trigger

import prisma from "../prisma";
import { getCustomer, fetchCampaigns, fetchKeywords } from "./client";
import { computeHealthScore } from "./health-score";

/**
 * Sync a single Google Ads account: pull campaigns + keywords,
 * compute health scores, and upsert into the database.
 */
export async function syncAccount(accountId: string) {
  const account = await prisma.googleAdsAccount.findUnique({
    where: { id: accountId },
    select: {
      id: true,
      customerId: true,
      refreshToken: true,
      isActive: true,
    },
  });

  if (!account || !account.isActive) {
    throw new Error(`Account ${accountId} not found or inactive`);
  }

  const customer = await getCustomer(
    account.customerId,
    account.refreshToken
  );

  // Step 1: Fetch campaigns from Google Ads
  const campaigns = await fetchCampaigns(customer);

  for (const campData of campaigns) {
    // Upsert campaign
    const campaign = await prisma.campaign.upsert({
      where: {
        // Find by Google's campaign ID + account
        accountId_googleCampId: {
          accountId: account.id,
          googleCampId: campData.googleCampId,
        },
      },
      update: {
        name: campData.name,
        status: campData.status,
        spend30d: campData.spend30d,
        conversions30d: campData.conversions30d,
        roas: campData.roas,
        ctr: campData.ctr,
        cpc: campData.cpc,
        impressions: campData.impressions,
        clicks: campData.clicks,
        lastSyncedAt: new Date(),
      },
      create: {
        accountId: account.id,
        googleCampId: campData.googleCampId,
        name: campData.name,
        status: campData.status,
        spend30d: campData.spend30d,
        conversions30d: campData.conversions30d,
        roas: campData.roas,
        ctr: campData.ctr,
        cpc: campData.cpc,
        impressions: campData.impressions,
        clicks: campData.clicks,
        lastSyncedAt: new Date(),
      },
    });

    // Step 2: Fetch keywords for this campaign
    const keywords = await fetchKeywords(customer, campData.googleCampId);

    for (const kwData of keywords) {
      await prisma.keyword.upsert({
        where: {
          campaignId_googleKeywordId: {
            campaignId: campaign.id,
            googleKeywordId: kwData.googleKeywordId,
          },
        },
        update: {
          text: kwData.text,
          matchType: kwData.matchType,
          status: kwData.status,
          spend30d: kwData.spend30d,
          conversions30d: kwData.conversions30d,
          ctr: kwData.ctr,
          cpc: kwData.cpc,
          impressions: kwData.impressions,
          clicks: kwData.clicks,
          lastSyncedAt: new Date(),
        },
        create: {
          campaignId: campaign.id,
          googleKeywordId: kwData.googleKeywordId,
          text: kwData.text,
          matchType: kwData.matchType,
          status: kwData.status,
          spend30d: kwData.spend30d,
          conversions30d: kwData.conversions30d,
          ctr: kwData.ctr,
          cpc: kwData.cpc,
          impressions: kwData.impressions,
          clicks: kwData.clicks,
          lastSyncedAt: new Date(),
        },
      });
    }

    // Step 3: Compute and save health score for this campaign
    const allKeywords = await prisma.keyword.findMany({
      where: { campaignId: campaign.id },
      select: {
        spend30d: true,
        conversions30d: true,
        ctr: true,
        aiRecommendation: true,
      },
    });

    const healthScore = computeHealthScore({
      roas: campData.roas,
      ctr: campData.ctr,
      spend: campData.spend30d,
      conversions: campData.conversions30d,
      keywords: allKeywords,
    });

    await prisma.campaign.update({
      where: { id: campaign.id },
      data: { healthScore },
    });
  }

  // Step 4: Mark account as synced
  await prisma.googleAdsAccount.update({
    where: { id: account.id },
    data: { lastSyncedAt: new Date() },
  });

  return {
    accountId: account.id,
    campaignsSynced: campaigns.length,
    syncedAt: new Date().toISOString(),
  };
}

/**
 * Sync all active accounts for a user.
 */
export async function syncAllAccounts(userId: string) {
  const accounts = await prisma.googleAdsAccount.findMany({
    where: { userId, isActive: true },
    select: { id: true },
  });

  const results = [];
  for (const account of accounts) {
    try {
      const result = await syncAccount(account.id);
      results.push(result);
    } catch (error) {
      results.push({
        accountId: account.id,
        error: error instanceof Error ? error.message : "Sync failed",
      });
    }
  }

  return results;
}
