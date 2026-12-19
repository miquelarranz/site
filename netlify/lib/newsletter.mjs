// Shared newsletter helpers: Resend API calls and signed confirmation tokens.
// Used by the Netlify Functions (signup) and scripts/newsletter-draft.mjs.

import { createHmac, timingSafeEqual } from 'node:crypto';

export const SITE = 'https://miquelarranz.com';
export const FROM = 'Miquel Arranz <hello@miquelarranz.com>';
export const REPLY_TO = 'hello@miquelarranz.com';
const RESEND = 'https://api.resend.com';
const TOKEN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function env(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

/** Call the Resend API. Returns parsed JSON, throws with Resend's error on failure. */
export async function resend(method, path, body) {
  const res = await fetch(`${RESEND}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${env('RESEND_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) {
    const err = new Error(`Resend ${method} ${path} → ${res.status}: ${text}`);
    err.status = res.status;
    throw err;
  }
  return text ? JSON.parse(text) : {};
}

const b64url = (buf) => Buffer.from(buf).toString('base64url');
const sign = (payload) => createHmac('sha256', env('NEWSLETTER_SECRET')).update(payload).digest('base64url');

/** Token proving the address owner clicked the link: payload.signature */
export function makeToken(email) {
  const payload = b64url(JSON.stringify({ e: email, t: Date.now() }));
  return `${payload}.${sign(payload)}`;
}

/** Returns the email if the token is valid and fresh, otherwise null. */
export function readToken(token) {
  const [payload, sig] = String(token || '').split('.');
  if (!payload || !sig) return null;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const { e, t } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (typeof e !== 'string' || Date.now() - t > TOKEN_MAX_AGE_MS) return null;
    return e;
  } catch {
    return null;
  }
}

/**
 * Check a Cloudflare Turnstile token. Returns true when it is valid.
 * If TURNSTILE_SECRET_KEY is not set the check is skipped (with a warning),
 * so the form keeps working until the keys are configured.
 */
export async function passesTurnstile(token, ip) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    console.warn('TURNSTILE_SECRET_KEY is not set: skipping bot check');
    return true;
  }
  if (!token) return false;
  const body = new URLSearchParams({ secret, response: String(token) });
  if (ip) body.set('remoteip', ip);
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    const data = await res.json();
    if (!data.success) console.warn('Turnstile rejected signup', data['error-codes']);
    return data.success === true;
  } catch (err) {
    console.error('Turnstile verification failed', err);
    return false;
  }
}

export const isEmail =(s) => typeof s === 'string' && s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

export function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const P = 'margin:0 0 20px;';

/** A plain link, displayed without the https:// prefix. */
export const link = (url, label = url.replace(/^https?:\/\//, '').replace(/\/$/, '')) =>
  `<a href="${escapeHtml(url)}" style="color:#2563eb;text-decoration:underline;">${escapeHtml(label)}</a>`;

/**
 * Minimal personal-letter email: system sans-serif text, no header or logo,
 * a thin rule and a small grey footer. Paragraphs and footer lines are HTML.
 */
export function emailHtml(paragraphs, footer) {
  const body = paragraphs.map((p) => `<p style="${P}">${p}</p>`).join('\n');
  const foot = footer.map((p) => `<p style="margin:0 0 12px;">${p}</p>`).join('\n');
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background:#ffffff;">
<div style="max-width:560px;margin:0 auto;padding:32px 24px;font-family:${FONT};font-size:16px;line-height:1.6;color:#1a1a1a;">
${body}
<hr style="border:none;border-top:1px solid #e5e5e5;margin:40px 0 24px;">
<div style="font-size:13px;line-height:1.5;color:#666666;">
${foot}
</div>
</div>
</body>
</html>`;
}

export const redirect = (path) => new Response(null, { status: 303, headers: { Location: path } });

/**
 * Wrap a function handler so any unexpected error (missing env var, Resend
 * down, …) is logged for Netlify's function logs and the visitor lands on the
 * friendly error page instead of Netlify's crash page.
 */
export const safely = (handler) => async (req) => {
  try {
    return await handler(req);
  } catch (err) {
    console.error(err);
    return redirect('/subscribe/error/');
  }
};
