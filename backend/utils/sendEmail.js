import nodemailer from 'nodemailer';

export async function sendEmail({ to, subject, html, text }) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_FROM } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.log(`\n[ABIXO EMAIL PREVIEW]\nTo: ${to}\nSubject: ${subject}\nBody: ${text || html}\n`);
    return { sent: false, preview: true };
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  await transporter.sendMail({
    from: EMAIL_FROM || 'ABIXO <support@abixo.com>',
    to,
    subject,
    text,
    html,
  });

  return { sent: true };
}
