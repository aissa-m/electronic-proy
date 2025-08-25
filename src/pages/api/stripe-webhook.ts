import type { APIRoute } from 'astro';
import Stripe from 'stripe';
import { prisma } from '../../lib/prisma';
import { generateCode, hashCode } from '../../lib/crypto';
import { sendVerificationEmail } from '../../lib/mail';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' });
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export const POST: APIRoute = async ({ request }) => {
  const sig = request.headers.get('stripe-signature');
  const raw = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(raw, sig!, endpointSecret);
  } catch (err: any) {
    return new Response(`Webhook error: ${err.message}`, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const email = session.customer_details?.email;
    if (!email || !session.id) {
      return new Response('Missing email or session id', { status: 200 });
    }

    // Idempotencia: ¿ya procesado?
    const exists = await prisma.verificationCode.findUnique({
      where: { sessionId: session.id },
      select: { id: true },
    });
    if (exists) return new Response('Already processed', { status: 200 });

    // Generar y persistir
    const code = generateCode(8);
    const codeHash = hashCode(code);
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await prisma.verificationCode.create({
      data: {
        email,
        codeHash,
        sessionId: session.id,
        expiresAt: expires,
        metadata: { payment_intent: session.payment_intent },
      },
    });

    // Enviar email
    await sendVerificationEmail(email, code);
  }

  return new Response('ok', { status: 200 });
};
