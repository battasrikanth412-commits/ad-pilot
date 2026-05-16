// ─── Google Ads API Client ─────────────────────────────────────────
// Wraps the `google-ads-api` npm package with our auth flow.
// Uses the user's encrypted refresh token from the database.
//
// GAQL Reference: https://developers.google.com/google-ads/api/docs/query/overview

import { GoogleAdsApi, type Customer } from "google-ads-api";
import { refreshAccessToken } from "./oauth";

let apiClient: GoogleAdsApi | null = null;

/**
 * Get the singleton Google Ads API client.
 * Requires GOOGLE_ADS_DEVELOPER_TOKEN in environment.
 */
function getApiClient(): GoogleAdsApi {
  if (apiClient) return apiClient;

  const developerToken = process.env.GOOGLE_ADS_DEVELOPER_TOKEN;
  const clientId = process.env.GOOGLE_ADS_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_ADS_CLIENT_SECRET;

  if (!developerToken || !clientId || !clientSecret) {
    throw new Error(
      "Missing Google Ads API credentials. Set GOOGLE_ADS_DEVELOPER_TOKEN, " +
        "GOOGLE_ADS_CLIENT_ID, and GOOGLE_ADS_CLIENT_SECRET in your .env file."
    );
  }

  apiClient = new GoogleAdsApi({
    client_id: clientId,
    client_secret: clientSecret,
    developer_token: developerToken,
  });

  return apiClient;
}

/**
 * Create a customer client for a specific Google Ads account.
 * Automatically refreshes the access token using the encrypted refresh token.
 */
export async function getCustomer(
  customerId: string,
  encryptedRefreshToken: string,
  loginCustomerId?: string
): Promise<Customer> {
  const client = getApiClient();

  // Decrypt and refresh token
  const { decrypt } = await import("../encryption");
  const refreshToken = decrypt(encryptedRefreshToken);

  return client.Customer({
    customer_id: customerId.replace(/-/g, ""), // Remove hyphens
    refresh_token: refreshToken,
    login_customer_id: loginCustomerId?.replace(/-/g, ""),
  });
}

// ─── GAQL Queries ──────────────────────────────────────────────────

/**
 * Fetch all enabled/paused campaigns with 30-day metrics.
 */
export async function fetchCampaigns(customer: Customer) {
  const results = await customer.query(`
    SELECT
      campaign.id,
      campaign.name,
      campaign.status,
      metrics.cost_micros,
      metrics.conversions,
      metrics.clicks,
      metrics.impressions,
      metrics.ctr,
      metrics.average_cpc
    FROM campaign
    WHERE campaign.status IN ('ENABLED', 'PAUSED')
    AND segments.date DURING LAST_30_DAYS
    ORDER BY metrics.cost_micros DESC
  `);

  return results.map((row: Record<string, unknown>) => {
    const campaign = row.campaign as {
      id: string;
      name: string;
      status: string;
    };
    const metrics = row.metrics as {
      cost_micros: string;
      conversions: number;
      clicks: string;
      impressions: string;
      ctr: number;
      average_cpc: number;
    };

    const spend = Number(metrics.cost_micros) / 1_000_000; // Micros → dollars
    const conversions = Math.round(metrics.conversions || 0);
    const clicks = Number(metrics.clicks);
    const impressions = Number(metrics.impressions);
    const ctr = metrics.ctr ? metrics.ctr * 100 : 0; // Fraction → percentage
    const cpc = metrics.average_cpc ? metrics.average_cpc / 1_000_000 : 0;
    const roas = spend > 0 ? (conversions * 50) / spend : 0; // Estimated ROAS

    return {
      googleCampId: String(campaign.id),
      name: campaign.name,
      status: campaign.status === "ENABLED" ? "active" : "paused",
      spend30d: Math.round(spend * 100) / 100,
      conversions30d: conversions,
      clicks,
      impressions,
      ctr: Math.round(ctr * 100) / 100,
      cpc: Math.round(cpc * 100) / 100,
      roas: Math.round(roas * 100) / 100,
    };
  });
}

/**
 * Fetch all keywords for a specific campaign with 30-day metrics.
 */
export async function fetchKeywords(
  customer: Customer,
  campaignId: string
) {
  const results = await customer.query(`
    SELECT
      ad_group_criterion.criterion_id,
      ad_group_criterion.keyword.text,
      ad_group_criterion.keyword.match_type,
      ad_group_criterion.status,
      metrics.cost_micros,
      metrics.conversions,
      metrics.clicks,
      metrics.impressions,
      metrics.ctr,
      metrics.average_cpc
    FROM keyword_view
    WHERE campaign.id = ${campaignId}
    AND ad_group_criterion.status IN ('ENABLED', 'PAUSED')
    AND segments.date DURING LAST_30_DAYS
    ORDER BY metrics.cost_micros DESC
    LIMIT 50
  `);

  return results.map((row: Record<string, unknown>) => {
    const criterion = row.ad_group_criterion as {
      criterion_id: string;
      keyword: { text: string; match_type: string };
      status: string;
    };
    const metrics = row.metrics as {
      cost_micros: string;
      conversions: number;
      clicks: string;
      impressions: string;
      ctr: number;
      average_cpc: number;
    };

    const spend = Number(metrics.cost_micros) / 1_000_000;
    const matchType = criterion.keyword.match_type
      .replace("MATCH_TYPE_", "")
      .toLowerCase();

    return {
      googleKeywordId: String(criterion.criterion_id),
      text: criterion.keyword.text,
      matchType: matchType === "unspecified" ? "broad" : matchType,
      status: criterion.status === "ENABLED" ? "active" : "paused",
      spend30d: Math.round(spend * 100) / 100,
      conversions30d: Math.round(metrics.conversions || 0),
      clicks: Number(metrics.clicks),
      impressions: Number(metrics.impressions),
      ctr: Math.round((metrics.ctr || 0) * 10000) / 100,
      cpc: Math.round(
        ((metrics.average_cpc || 0) / 1_000_000) * 100
      ) / 100,
    };
  });
}

/**
 * Fetch all accessible customer accounts (for account picker).
 * Uses the manager account to list accessible customers.
 */
export async function fetchAccessibleCustomers(
  encryptedRefreshToken: string
): Promise<{ customerId: string; name: string }[]> {
  const accessToken = await refreshAccessToken(encryptedRefreshToken);
  const developerToken = process.env.GOOGLE_ADS_DEVELOPER_TOKEN;

  const response = await fetch(
    "https://googleads.googleapis.com/v18/customers:listAccessibleCustomers",
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "developer-token": developerToken || "",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to list accessible customers");
  }

  const data = (await response.json()) as {
    resourceNames: string[];
  };

  // Resource names are like "customers/1234567890"
  return data.resourceNames.map((rn: string) => ({
    customerId: rn.replace("customers/", ""),
    name: rn.replace("customers/", ""), // Will be updated during sync
  }));
}
