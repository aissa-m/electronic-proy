import { Resend } from 'resend';
const resend = new Resend(process.env.RESEND_API_KEY!);

export async function sendVerificationEmail(to: string, code: string) {
  // Ajusta tu remitente verificado en Resend
  return resend.emails.send({
    from: 'Codes <no-reply@tu-dominio.com>',
    to,
    subject: 'Tu código de verificación',
    html: `
      <p>¡Gracias por tu compra!</p>
      <p>Tu código es: <strong style="font-size:20px">${code}</strong></p>
      <p>Caduca en 24 horas. No lo compartas.</p>
    `,
    text: `Tu código: ${code} (caduca en 24h)`,
  });
}
