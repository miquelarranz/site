#!/usr/bin/env node
// Create a Resend broadcast (draft, not sent) for one or more posts:
// a short personal note, a plain link, a sign-off.
//
// Usage:
//   node scripts/newsletter-draft.mjs <slug> [<slug>...]
//   node scripts/newsletter-draft.mjs --dry-run <slug>
//
// Env (not needed for --dry-run):
//   RESEND_API_KEY, RESEND_AUDIENCE_ID
//
// Prints a JSON array to stdout: [{ slug, title, id, url }] (url = the
// broadcast in the Resend dashboard). Posts marked `draft: true` are skipped.

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { FROM, SITE, env, resend } from '../netlify/lib/newsletter.mjs';

const POSTS_DIR = 'src/content/posts';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const slugs = args.filter((a) => !a.startsWith('--'));

if (slugs.length === 0) {
  console.error('Usage: node scripts/newsletter-draft.mjs [--dry-run] <slug> [<slug>...]');
  process.exit(1);
}

let audienceId = null;
if (!dryRun) {
  env('RESEND_API_KEY'); // fail early if missing
  audienceId = env('RESEND_AUDIENCE_ID');
}

/** Minimal frontmatter reader: top-level `key: value` scalars only. */
function parsePost(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error('No frontmatter found');
  const [, fm, body] = match;
  const data = {};
  for (const line of fm.split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!m) continue;
    let value = m[2].trim();
    if (/^(["']).*\1$/.test(value)) value = value.slice(1, -1).replace(/\\"/g, '"');
    data[m[1]] = value;
  }
  return { data, body };
}

// The email: a short personal note, a plain link, a sign-off.
// Set `newsletter: "..."` in a post's frontmatter to write the note yourself.
function buildEmail({ title, description, newsletter, slug }) {
  const url = `${SITE}/writing/${slug}/`;
  const note = newsletter || `I've just published a new post, "${title}". ${description}`;
  const unsubscribe = '{{{RESEND_UNSUBSCRIBE_URL}}}';
  const text = [
    'Hi,',
    '',
    note,
    '',
    url,
    '',
    'Cheers,',
    'Miquel',
    '',
    '--',
    `Unsubscribe: ${unsubscribe}`,
  ].join('\n');
  // Same content as bare HTML (no styling) for clients that prefer it.
  const html = [
    '<p>Hi,</p>',
    `<p>${escapeHtml(note)}</p>`,
    `<p><a href="${url}">${url}</a></p>`,
    '<p>Cheers,<br>Miquel</p>',
    `<p style="color:#888;font-size:12px;">--<br><a href="${unsubscribe}" style="color:#888;">Unsubscribe</a></p>`,
  ].join('\n');
  return { subject: title, text, html };
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function createDraft(email, slug) {
  // Without `send`/`scheduled_at`, Resend keeps the broadcast as a draft.
  return resend('POST', '/broadcasts', {
    audience_id: audienceId,
    from: FROM,
    subject: email.subject,
    text: email.text,
    html: email.html,
    name: `New post: ${slug}`,
  });
}

const results = [];
for (const slug of slugs) {
  const source = await readFile(join(POSTS_DIR, `${slug}.mdx`), 'utf8');
  const { data } = parsePost(source);

  if (data.draft === 'true') {
    console.error(`Skipping ${slug}: marked as draft.`);
    continue;
  }

  const email = buildEmail({ ...data, slug });

  if (dryRun) {
    console.error(`--- ${slug} ---\nSubject: ${email.subject}\n\n${email.text}\n`);
    results.push({ slug, title: data.title, id: null, url: null });
    continue;
  }

  const created = await createDraft(email, slug);
  results.push({
    slug,
    title: data.title,
    id: created.id,
    url: `https://resend.com/broadcasts/${created.id}`,
  });
  console.error(`Created draft for ${slug}: ${created.id}`);
}

console.log(JSON.stringify(results));
