import { stripe } from "@/app/_lib/stripe";
import { updateUserPointsByEmail } from "@/modules/users/user.service";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

const webhookSecret = process.env.STRIPE_WEBHOOK_KEY;

export async function POST(req: Request) {
  const rawBody = await req.text();
  const headersList = await headers();
  const signature = headersList.get("stripe-signature");

  if (!signature || !webhookSecret) {
    return NextResponse.json(
      { error: "Missing Stripe signature or webhook secret" },
      { status: 400 },
    );
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid signature" },
      { status: 400 },
    );
  }

  if (event.type === "checkout.session.completed") {
    const { amount_total, customer_email, metadata } = event.data.object;
    const points = metadata?.points
      ? Number(metadata.points)
      : Math.floor(Number(amount_total || 0) / 200);

    if (customer_email && points > 0) {
      await updateUserPointsByEmail(customer_email, points);
    }
  }

  return NextResponse.json({ received: true });
}
