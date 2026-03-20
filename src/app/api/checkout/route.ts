import { NextRequest, NextResponse } from "next/server";
import { getStripe, FILING_KIT_PRICE, FILING_KIT_PRODUCT_NAME } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  try {
    const { state, claimType, amount } = await req.json();
    
    const stripe = getStripe();
    
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: FILING_KIT_PRODUCT_NAME,
              description: `Complete filing kit for ${state} small claims court — ${claimType} claim ($${amount})`,
            },
            unit_amount: FILING_KIT_PRICE,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${req.nextUrl.origin}/success?session_id={CHECKOUT_SESSION_ID}&state=${state}&type=${claimType}`,
      cancel_url: `${req.nextUrl.origin}`,
      metadata: {
        state,
        claimType,
        amount: String(amount),
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error: unknown) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
