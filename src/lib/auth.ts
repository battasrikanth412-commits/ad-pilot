// ─── Authentication Helpers ────────────────────────────────────────
// Centralized auth utilities used across all API routes.
//
// SECURITY: Auth is fail-closed in production. If Clerk is not configured
// and NODE_ENV === 'production', all requests are rejected.

import prisma from "./prisma";

/**
 * Check if Clerk is configured.
 * SECURITY: This is a function (not a module-level const) so it's
 * re-evaluated on each call — safe for serverless cold starts and
 * env var changes without redeployment.
 */
export function isClerkConfigured(): boolean {
  const key = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  return !!key && key.startsWith("pk_");
}

/**
 * Get the authenticated user from the database.
 * - With Clerk configured: Uses Clerk's auth() to get the user ID
 * - Without Clerk (dev mode only): Falls back to the first user in the DB
 * - Without Clerk (production): Returns null → forces 401
 */
export async function getAuthenticatedUser() {
  if (isClerkConfigured()) {
    // Dynamic import to avoid errors when Clerk isn't installed
    const { auth } = await import("@clerk/nextjs/server");
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return null;
    }

    // Find or create user in our database
    let user = await prisma.user.findUnique({
      where: { clerkId },
    });

    if (!user) {
      // First-time sign-in — sync user from Clerk
      user = await prisma.user.create({
        data: {
          clerkId,
          email: `user-${clerkId}@adpilot.app`,
          name: "New User",
          plan: "free",
        },
      });
    }

    return user;
  }

  // SECURITY: Fail-closed in production — never return demo user
  if (process.env.NODE_ENV === "production") {
    return null;
  }

  // Dev mode only — return first user (demo mode)
  return prisma.user.findFirst();
}

/**
 * Verify that a campaign belongs to the authenticated user.
 * Prevents IDOR (Insecure Direct Object Reference) attacks.
 */
export async function verifyCampaignOwnership(
  userId: string,
  campaignId: string
): Promise<boolean> {
  const campaign = await prisma.campaign.findFirst({
    where: {
      id: campaignId,
      account: {
        userId,
      },
    },
    select: { id: true },
  });

  return campaign !== null;
}

/**
 * Verify that an optimization belongs to the authenticated user.
 * Prevents unauthorized mutation of other users' data.
 */
export async function verifyOptimizationOwnership(
  userId: string,
  optimizationId: string
): Promise<boolean> {
  const optimization = await prisma.optimization.findFirst({
    where: {
      id: optimizationId,
      userId,
    },
    select: { id: true },
  });

  return optimization !== null;
}
