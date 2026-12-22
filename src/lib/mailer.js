import nodemailer from 'nodemailer';

export function isSmtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function createTransport() {
  if (!isSmtpConfigured()) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

/**
 * Sends transactional or campaign emails via configured SMTP.
 * When SMTP env variables are unset, safely reports previewMode without faking delivery.
 */
export async function sendMail({ to, subject, html, text }) {
  const transport = createTransport();
  if (!transport) {
    return { sent: false, previewMode: true, reason: 'SMTP_HOST not configured' };
  }

  const fromName = process.env.SMTP_FROM_NAME || 'ZeroTrace Security Dispatch';
  const fromEmail = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER;

  const info = await transport.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to,
    subject,
    html,
    text,
  });

  return { sent: true, messageId: info.messageId };
}
