// POST /api/subscribe — sends a confirmation email (double opt-in).
// The address is only added to the newsletter segment once the link is clicked.

import { FROM, SITE, emailHtml, isEmail, link as a, makeToken, resend } from '../lib/newsletter.mjs';

export const config = { path: '/api/subscribe' };

const redirect = (path) => new Response(null, { status: 303, headers: { Location: path } });

export default async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });

  const form = await req.formData();
  // Honeypot: real people never fill this hidden field.
  if (form.get('website')) return redirect('/subscribe/check-email/');

  const email = String(form.get('email') || '').trim().toLowerCase();
  if (!isEmail(email)) return redirect('/subscribe/error/');

  const link = `${SITE}/api/confirm?token=${encodeURIComponent(makeToken(email))}`;
  const text = [
    'Hey there 👋,',
    '',
    'Thanks for subscribing to new posts from miquelarranz.com. Please confirm by opening this link:',
    '',
    link,
    '',
    "If this wasn't you, just ignore this email and nothing will happen.",
    '',
    'Best,',
    'Miquel',
  ].join('\n');
  const html = emailHtml(
    [
      'Hey there 👋,',
      'Thanks for subscribing to new posts from miquelarranz.com. Please confirm by clicking the link below:',
      a(link, 'Confirm my subscription'),
      "If this wasn't you, just ignore this email and nothing will happen.",
      'Best,<br>Miquel',
    ],
    ["You're receiving this email because this address was entered on miquelarranz.com."],
  );

  try {
    await resend('POST', '/emails', { from: FROM, to: [email], subject: 'Confirm your subscription', text, html });
  } catch (err) {
    console.error(err);
    return redirect('/subscribe/error/');
  }
  return redirect('/subscribe/check-email/');
};
