import crypto from 'node:crypto';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateCode(len = 8) {
  let out = '';
  const bytes = crypto.randomBytes(len);
  for (let i = 0; i < len; i++) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}

export function hashCode(code: string) {
  const pepper = process.env.CODE_PEPPER!;
  return crypto.createHmac('sha256', pepper).update(code).digest('hex');
}
