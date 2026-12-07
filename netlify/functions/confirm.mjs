// GET /api/confirm?token=… — adds the confirmed address to the newsletter
// segment in Resend (creating the contact if needed).

import { env, readToken, resend } from '../lib/newsletter.mjs';

export const config = { path: '/api/confirm' };

const redirect = (path) => new Response(null, { status: 303, headers: { Location: path } });

export default async (req) => {
  const email = readToken(new URL(req.url).searchParams.get('token'));
  if (!email) return redirect('/subscribe/error/');

  const segment = env('RESEND_SEGMENT_ID');
  try {
    await resend('POST', '/contacts', { email, unsubscribed: false, segments: [{ id: segment }] });
  } catch (err) {
    // Already a contact (maybe unsubscribed earlier, or added by hand):
    // resubscribe them and make sure they're in the newsletter segment.
    try {
      const contact = encodeURIComponent(email);
      await resend('PATCH', `/contacts/${contact}`, { unsubscribed: false });
      await resend('POST', `/contacts/${contact}/segments/${segment}`);
    } catch (err2) {
      console.error(err, err2);
      return redirect('/subscribe/error/');
    }
  }
  return redirect('/subscribe/confirmed/');
};
