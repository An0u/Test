import type { Listing, Settings } from './types';

export type NotifyResult = { sent: boolean; error?: string };

function isEmailConfigured(): boolean {
  return Boolean(process.env.SMTP_URL || (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS));
}

export async function sendEmailNotification(settings: Settings, newListings: Listing[]): Promise<NotifyResult> {
  if (!settings.notificationEmail) return { sent: false };
  if (!newListings.length) return { sent: false };
  if (!isEmailConfigured()) return { sent: false };

  const nodemailer = await import('nodemailer');

  let transporter;
  if (process.env.SMTP_URL) {
    transporter = nodemailer.createTransport(process.env.SMTP_URL);
  } else {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Boolean(process.env.SMTP_SECURE === 'true'),
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }

  const subject = `[PropertyFinder] ${newListings.length} new properties`
  const lines = newListings.map((l) => `- ${l.title} (${l.provider}) ${l.price ? `€${l.price}` : ''}\n  ${l.address ?? ''}\n  ${l.url}`);
  const text = `Found ${newListings.length} new properties matching your filters.\n\n${lines.join('\n\n')}`;
  const html = `<p>Found <b>${newListings.length}</b> new properties matching your filters.</p>${newListings
    .map(
      (l) =>
        `<div style="margin-bottom:12px"><div><b>${l.title}</b> (${l.provider}) ${l.price ? `€${l.price.toLocaleString()}` : ''}</div><div>${l.address ?? ''}</div><div><a href="${l.url}">Open listing</a></div></div>`
    )
    .join('')}`;

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER || 'PropertyFinder <no-reply@example.com>',
      to: settings.notificationEmail,
      subject,
      text,
      html,
    });
    return { sent: true };
  } catch (err: any) {
    return { sent: false, error: String(err?.message || err) };
  }
}
