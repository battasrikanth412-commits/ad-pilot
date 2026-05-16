// ─── Google OAuth: Callback ────────────────────────────────────────
// GET /api/google/callback
// Google redirects here after user grants consent.
// Exchanges the auth code for tokens, saves the account, then redirects.

import { NextResponse } from "next/server";
import { exchangeCodeForTokens } from "@/lib/google-ads/oauth";
import { fetchAccessibleCustomers } from "@/lib/google-ads/client";
import prisma from "@/lib/prisma";
import { logError } from "@/lib/api-security";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state"); // userId
  const error = url.searchParams.get("error");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  // User denied access
  if (error) {
    return NextResponse.redirect(
      `${appUrl}/dashboard/settings?error=google_denied`
    );
  }

  if (!code || !state) {
    return NextResponse.redirect(
      `${appUrl}/dashboard/settings?error=missing_params`
    );
  }

  try {
    // Step 1: Exchange code for tokens
    const { refreshToken, email } = await exchangeCodeForTokens(code);

    // Step 2: Get accessible customer accounts
    const customers = await fetchAccessibleCustomers(refreshToken);

    if (customers.length === 0) {
      return NextResponse.redirect(
        `${appUrl}/dashboard/settings?error=no_accounts`
      );
    }

    // Step 3: Save the first accessible account
    // (In a full implementation, show an account picker UI)
    const customerId = customers[0].customerId;

    await prisma.googleAdsAccount.upsert({
      where: {
        userId_customerId: {
          userId: state,
          customerId,
        },
      },
      update: {
        refreshToken,
        accountName: email,
        isActive: true,
      },
      create: {
        userId: state,
        customerId,
        accountName: email,
        refreshToken,
        isActive: true,
      },
    });

    // Step 4: Redirect back to settings with success
    return NextResponse.redirect(
      `${appUrl}/dashboard/settings?success=google_connected`
    );
  } catch (err) {
    logError("/api/google/callback", err);
    return NextResponse.redirect(
      `${appUrl}/dashboard/settings?error=connection_failed`
    );
  }
}
