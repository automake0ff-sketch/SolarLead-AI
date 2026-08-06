import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
  apiVersion: '2024-12-18.acac' as any,
});

export const PLANS = [
  {
    id: "price_starter_id",
    name: "Starter",
    price: 49,
    studies: "Hasta 100 estudios"
  },
  {
    id: "price_pro_id",
    name: "Pro",
    price: 99,
    studies: "Estudios ilimitados"
  }
] as const;

export async function createCheckoutSession(planId: string, customerEmail: string, origin: string) {
  if (!process.env.STRIPE_SECRET_KEY) {
    console.warn("STRIPE_SECRET_KEY no está configurada.");
    return { url: `${origin}/dashboard` };
  }

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: planId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      customer_email: customerEmail,
      success_url: `${origin}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/dashboard`,
    });

    return { sessionId: session.id, url: session.url };
  } catch (error) {
    console.error("Error al crear la sesión de Stripe Checkout:", error);
    throw error;
  }
}