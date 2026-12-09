// GET /api/confirm?token=… — adds the confirmed address to the newsletter
// segment in Resend (creating the contact if needed).

import { env, readToken, redirect, resend, safely } from '../lib/newsletter.mjs';

export const config = { path: '/api/confirm' };

export default safely(async (req) => {
  const email = readToken(new URL(req.url).searchParams.get('token'));
  if (!email) return redirect('/subscribe/error/');

  const segment = env('RESEND_SEGMENT_ID');
  try {
    await resend('POST', '/contacts', { email, unsubscribed: false, segments: [{ id: segment }] });
  } catch (err) {
    // Already a contact (maybe unsubscribed earlier, or added by hand):
    // resubscribe them and make sure they're in the newsletter segment.
    console.warn('Create contact failed, updating existing contact instead:', err.message);
    const contact = encodeURIComponent(email);
    await resend('PATCH', `/contacts/${contact}`, { unsubscribed: false });
    await resend('POST', `/contacts/${contact}/segments/${segment}`);
  }
  return redirect('/subscribe/confirmed/');
});
