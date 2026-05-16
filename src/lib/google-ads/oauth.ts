// ─── Google Ads OAuth Flow ─────────────────────────────────────────
// Handles the OAuth 2.0 authorization flow to connect a user's
// Google Ads account to AdPilot.
//
// Flow: User clicks "Connect Google Ads" → redirected to Google consent
// → Google redirects back with auth code → we exchange for refresh token
// → encrypted refresh token stored in DB

import { encrypt } from "../encryption";

const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";

// Required scope for Google Ads API access
const SCOPES = [
  "https://www.googleapis.com/auth/adwords",
  "https://www.googleapis.com/auth/userinfo.email",
].join(" ");

function getOAuthConfig() {
  const clientId = process.env.GOOGLE_ADS_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_ADS_CLIENT_SECRET;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  if (!clientId || !clientSecret) {
    throw new Error(
      "Missing GOOGLE_ADS_CLIENT_ID or GOOGLE_ADS_CLIENT_SECRET. " +
        "Set these in your .env file from Google Cloud Console."
    );
  }

  return {
    clientId,
    clientSecret,
    redirectUri: `${appUrl}/api/google/callback`,
  };
}

/**
 * Generate the Google OAuth consent URL.
 * The `state` parameter carries the user ID to link the account after callback.
 */
export function getAuthorizationUrl(userId: string): string {
  const { clientId, redirectUri } = getOAuthConfig();

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: SCOPES,
    access_type: "offline", // Required to get a refresh_token
    prompt: "consent", // Force consent to always get refresh_token
    state: userId, // Carry user ID through the OAuth flow
    include_granted_scopes: "true",
  });

  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
}

/**
 * Exchange an authorization code for tokens.
 * Returns the refresh_token (encrypted) and user email.
 */
export async function exchangeCodeForTokens(code: string): Promise<{
  refreshToken: string; // Already encrypted
  accessToken: string;
  email: string;
}> {
  const { clientId, clientSecret, redirectUri } = getOAuthConfig();

  // Step 1: Exchange auth code for tokens
  const tokenResponse = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenResponse.ok) {
    const error = await tokenResponse.text();
    throw new Error(`Token exchange failed: ${error}`);
  }

  const tokens = (await tokenResponse.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in: number;
    token_type: string;
  };

  if (!tokens.refresh_token) {
    throw new Error(
      "No refresh_token received. The user may need to revoke access " +
        "at https://myaccount.google.com/permissions and try again."
    );
  }

  // Step 2: Get user email from Google
  const userInfoResponse = await fetch(
    "https://www.googleapis.com/oauth2/v2/userinfo",
    {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    }
  );
  const userInfo = (await userInfoResponse.json()) as { email: string };

  return {
    refreshToken: encrypt(tokens.refresh_token), // Encrypted before storage
    accessToken: tokens.access_token,
    email: userInfo.email,
  };
}

/**
 * Refresh an access token using a refresh token.
 * Called before every Google Ads API request.
 */
export async function refreshAccessToken(
  encryptedRefreshToken: string
): Promise<string> {
  const { decrypt } = await import("../encryption");
  const refreshToken = decrypt(encryptedRefreshToken);
  const { clientId, clientSecret } = getOAuthConfig();

  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to refresh access token — user may need to re-authorize");
  }

  const data = (await response.json()) as { access_token: string };
  return data.access_token;
}
