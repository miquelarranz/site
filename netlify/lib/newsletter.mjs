// Shared newsletter helpers: Resend API calls and signed confirmation tokens.
// Used by the Netlify Functions (signup) and scripts/newsletter-draft.mjs.

import { createHmac, timingSafeEqual } from 'node:crypto';

export const SITE = 'https://miquelarranz.com';
export const FROM = 'Miquel Arranz <newsletter@miquelarranz.com>';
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

export const isEmail = (s) => typeof s === 'string' && s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
