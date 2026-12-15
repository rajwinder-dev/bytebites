import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/app/_lib/stripe";
import { auth } from "@/app/_lib/Auth";

const priceMap: Record<number, number> = {
  25: 50,
  50: 100,
  75: 150,
  200: 200,
};

export async function POST(req: Request) {
  const formData = await req.formData();
  const points = Number(formData.get("points"));

  if (!priceMap[points]) {
    return NextResponse.json(
      { error: "Invalid point selection" },
      { status: 400 },
    );
  }

  const userSession = await auth();
  if (!userSession?.user?.email) {
    return NextResponse.json(
      { error: "You need to login first" },
      { status: 401 },
    );
  }

  try {
    const headersList = await headers();
    const origin =
      headersList.get("origin") ||
      process.env.NEXTAUTH_URL ||
      "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      success_url: `${origin}/dashboard?payment=success`,
      cancel_url: `${origin}/dashboard?payment=cancelled`,
      customer_email: userSession.user.email,
      client_reference_id: userSession.user.id,
      metadata: {
        points: String(points),
        userId: String(userSession.user.id),
      },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "inr",
            unit_amount: priceMap[points] * 100,
            product_data: {
              name: `${points} ByteBites AI Credits`,
              description: "Credits used for generating AI recipes & meal ideas",
            },
          },
        },
      ],
    });

    return NextResponse.redirect(session.url as string, 303);
  } catch (err) {
    const error = err as { message?: string; statusCode?: number };
    return NextResponse.json(
      { error: error.message || "Stripe checkout failed" },
      { status: error.statusCode || 500 },
    );
  }
}
