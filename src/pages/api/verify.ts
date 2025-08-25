import type { APIRoute } from 'astro';
import { prisma } from '../../lib/prisma';
import { hashCode } from '../../lib/crypto';

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => ({}));
  const { email, code } = body ?? {};

  if (!email || !code) {
    return new Response(JSON.stringify({ ok: false, error: 'Missing email or code' }), {
      status: 400,
      headers: { 'content-type': 'application/json' },
    });
  }

  const codeHash = hashCode(code);
  const record = await prisma.verificationCode.findFirst({
    where: { email, codeHash },
  });

  if (!record) {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid code' }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  }

  if (record.status !== 'ISSUED') {
    return new Response(JSON.stringify({ ok: false, error: `Code status: ${record.status}` }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  }

  if (record.expiresAt < new Date()) {
    return new Response(JSON.stringify({ ok: false, error: 'Expired' }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  }

  // marcar como usado
  await prisma.verificationCode.update({
    where: { id: record.id },
    data: { status: 'USED', usedAt: new Date() },
  });

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
};
