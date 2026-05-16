import { NextResponse } from "next/server";
import { Webhook } from "svix";
import prisma from "@/lib/prisma";
import {
  enforceRateLimit,
  logError,
} from "@/lib/api-security";

// Clerk sends webhook events when users sign up, update, or delete accounts.
// This keeps our local database in sync with Clerk's user data.
export async function POST(request: Request) {
  // Rate limit webhooks to prevent flooding
  const rateLimited = enforceRateLimit(request, {
    maxRequests: 30,
    windowMs: 60000,
    prefix: "webhook",
  });
  if (rateLimited) return rateLimited;

  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  // SECURITY: Always verify webhook signatures.
  // In production, reject if no secret is configured.
  // In dev, allow unverified payloads for local testing only.
  if (!WEBHOOK_SECRET) {
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { error: "Webhook not configured" },
        { status: 500 }
      );
    }
    // Dev mode warning
    console.warn(
      "⚠️  CLERK_WEBHOOK_SECRET not set — accepting unverified webhook (dev only)"
    );
  }

  const body = await request.text();
  const headerPayload = Object.fromEntries(request.headers.entries());

  let evt: {
    type: string;
    data: {
      id: string;
      email_addresses?: { email_address: string }[];
      first_name?: string | null;
      last_name?: string | null;
    };
  };

  if (WEBHOOK_SECRET) {
    try {
      const wh = new Webhook(WEBHOOK_SECRET);
      evt = wh.verify(body, {
        "svix-id": headerPayload["svix-id"],
        "svix-timestamp": headerPayload["svix-timestamp"],
        "svix-signature": headerPayload["svix-signature"],
      }) as typeof evt;
    } catch {
      return NextResponse.json(
        { error: "Invalid webhook signature" },
        { status: 401 }
      );
    }
  } else {
    // Dev mode only — parse without verification
    try {
      evt = JSON.parse(body);
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body" },
        { status: 400 }
      );
    }
  }

  const { type, data } = evt;

  try {
    switch (type) {
      case "user.created": {
        const email =
          data.email_addresses?.[0]?.email_address || `user-${data.id}@adpilot.app`;
        const name = [data.first_name, data.last_name]
          .filter(Boolean)
          .join(" ") || null;

        await prisma.user.upsert({
          where: { clerkId: data.id },
          update: { email, name },
          create: {
            clerkId: data.id,
            email,
            name,
            plan: "free",
          },
        });
        break;
      }

      case "user.updated": {
        const email =
          data.email_addresses?.[0]?.email_address || undefined;
        const name = [data.first_name, data.last_name]
          .filter(Boolean)
          .join(" ") || undefined;

        await prisma.user.updateMany({
          where: { clerkId: data.id },
          data: {
            ...(email && { email }),
            ...(name && { name }),
          },
        });
        break;
      }

      case "user.deleted": {
        await prisma.user.deleteMany({
          where: { clerkId: data.id },
        });
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    logError("/api/webhooks/clerk", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
