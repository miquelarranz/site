// GET /api/confirm?token=… — adds the confirmed address to the Resend audience.

import { env, readToken, resend } from '../lib/newsletter.mjs';

export const config = { path: '/api/confirm' };

const redirect = (path) => new Response(null, { status: 303, headers: { Location: path } });

export default async (req) => {
  const email = readToken(new URL(req.url).searchParams.get('token'));
  if (!email) return redirect('/subscribe/error/');

  const audience = env('RESEND_AUDIENCE_ID');
  try {
    await resend('POST', `/audiences/${audience}/contacts`, { email, unsubscribed: false });
  } catch (err) {
    // Already a contact (maybe unsubscribed earlier): make sure they're subscribed.
    try {
      await resend('PATCH', `/audiences/${audience}/contacts/${encodeURIComponent(email)}`, { unsubscribed: false });
    } catch (err2) {
      console.error(err, err2);
      return redirect('/subscribe/error/');
    }
  }
  return redirect('/subscribe/confirmed/');
};
