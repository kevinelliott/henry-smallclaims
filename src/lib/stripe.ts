import Stripe from 'stripe';

let stripeInstance: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripeInstance) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error('STRIPE_SECRET_KEY not set');
    stripeInstance = new Stripe(key, { apiVersion: '2025-01-27.acacia' as Stripe.LatestApiVersion });
  }
  return stripeInstance;
}

export const FILING_KIT_PRICE = 1999; // $19.99
export const FILING_KIT_PRODUCT_NAME = "Small Claims Filing Kit";
