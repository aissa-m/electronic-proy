import type { APIRoute } from 'astro';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' });

export const POST: APIRoute = async () => {
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    success_url: `${process.env.PUBLIC_SITE_URL}/gracias?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.PUBLIC_SITE_URL}/`,
    line_items: [
      {
        price_data: {
          currency: 'eur',
          product_data: { name: 'Código de verificación' },
          unit_amount: 500, // 5,00 €
        },
        quantity: 1,
      },
    ],
    // útil si quieres distinguir productos
    metadata: { productType: 'verification_code' },
    // impuestos automáticos opcional
    // automatic_tax: { enabled: true },
  });

  return new Response(JSON.stringify({ url: session.url }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
};
