// ─── Stripe Webhook Handler ───────────────────────────────────────
// POST /api/webhooks/stripe
// Handles subscription lifecycle events from Stripe.

import { NextResponse } from "next/server";
import { constructWebhookEvent } from "@/lib/stripe/client";
import prisma from "@/lib/prisma";
import { logError } from "@/lib/api-security";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event;
  try {
    event = await constructWebhookEvent(body, signature);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const userId = session.metadata?.userId;
        const plan = session.metadata?.plan;
        const customerId =
          typeof session.customer === "string"
            ? session.customer
            : session.customer?.id;
        const subscriptionId =
          typeof session.subscription === "string"
            ? session.subscription
            : session.subscription?.id;

        if (userId && customerId) {
          await prisma.user.update({
            where: { id: userId },
            data: {
              plan: plan || "starter",
              stripeCustomerId: customerId,
              stripeSubId: subscriptionId || undefined,
            },
          });
        }
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object;
        const customerId =
          typeof subscription.customer === "string"
            ? subscription.customer
            : subscription.customer?.id;

        if (customerId && subscription.status === "active") {
          const plan = subscription.metadata?.plan;
          if (plan) {
            await prisma.user.updateMany({
              where: { stripeCustomerId: customerId },
              data: { plan },
            });
          }
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object;
        const customerId =
          typeof subscription.customer === "string"
            ? subscription.customer
            : subscription.customer?.id;

        if (customerId) {
          await prisma.user.updateMany({
            where: { stripeCustomerId: customerId },
            data: { plan: "free", stripeSubId: null },
          });
        }
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object;
        const customerId =
          typeof invoice.customer === "string"
            ? invoice.customer
            : invoice.customer?.id;

        // Log failed payment — could send email notification here
        console.warn(`Payment failed for customer ${customerId}`);
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    logError("/api/webhooks/stripe", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
