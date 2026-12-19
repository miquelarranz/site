#!/usr/bin/env node
// Create a Resend broadcast (draft, not sent) for one or more posts:
// a short personal note, a plain link, a sign-off.
//
// Usage:
//   node scripts/newsletter-draft.mjs <slug> [<slug>...]
//   node scripts/newsletter-draft.mjs --dry-run <slug>   (prints text, saves HTML preview)
//
// Env (not needed for --dry-run):
//   RESEND_API_KEY, RESEND_SEGMENT_ID
//
// Prints a JSON array to stdout: [{ slug, title, id, url }] (url = the
// broadcast in the Resend dashboard). Posts marked `draft: true` are skipped.

import { readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { FROM, REPLY_TO, SITE, emailHtml, env, escapeHtml, link, resend } from '../netlify/lib/newsletter.mjs';

const POSTS_DIR = 'src/content/posts';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const slugs = args.filter((a) => !a.startsWith('--'));

if (slugs.length === 0) {
  console.error('Usage: node scripts/newsletter-draft.mjs [--dry-run] <slug> [<slug>...]');
  process.exit(1);
}

let segmentId = null;
if (!dryRun) {
  env('RESEND_API_KEY'); // fail early if missing
  segmentId = env('RESEND_SEGMENT_ID');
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

/** The post's first prose paragraph (the hook), as plain text. */
function firstParagraph(body) {
  for (const block of body.split(/\r?\n\s*\r?\n/)) {
    const b = block.trim();
    if (!b || /^(import|export)\s/.test(b) || /^[<#>`!|\-*]/.test(b)) continue;
    return b
      .replace(/\s*\r?\n\s*/g, ' ')
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1') // links/images → their text
      .replace(/(\*\*|__|\*|_|`)(.+?)\1/g, '$2'); // bold/italic/code → plain
  }
  return '';
}

// The email: "Hey there 👋", which post it is, the post's opening paragraph
// as a hook, a plain link and a sign-off. Set `newsletter: "..."` in a post's
// frontmatter to use your own words instead of the opening paragraph.
function buildEmail({ title, description, newsletter, slug }, body) {
  const url = `${SITE}/writing/${slug}/`;
  const intro = `I've just published a new post: "${title}".`;
  const hook = newsletter || firstParagraph(body) || description;
  const unsubscribe = '{{{RESEND_UNSUBSCRIBE_URL}}}';
  const text = [
    'Hey there 👋,',
    '',
    intro,
    '',
    hook,
    '',
    url,
    '',
    'Best,',
    'Miquel',
    '',
    '---',
    "You're receiving this email because you subscribed to new posts on miquelarranz.com.",
    `Unsubscribe: ${unsubscribe}`,
  ].join('\n');
  const html = emailHtml(
    ['Hey there 👋,', escapeHtml(intro), escapeHtml(hook), link(url), 'Best,<br>Miquel'],
    [
      "You're receiving this email because you subscribed to new posts on miquelarranz.com.",
      `Want to stop receiving these emails? You can ${link(unsubscribe, 'unsubscribe from this list')}.`,
    ],
  );
  return { subject: title, text, html };
}

function createDraft(email, slug) {
  // Without `send`/`scheduled_at`, Resend keeps the broadcast as a draft.
  return resend('POST', '/broadcasts', {
    segment_id: segmentId,
    from: FROM,
    reply_to: REPLY_TO,
    subject: email.subject,
    text: email.text,
    html: email.html,
    name: `New post: ${slug}`,
  });
}

const results = [];
for (const slug of slugs) {
  const source = await readFile(join(POSTS_DIR, `${slug}.mdx`), 'utf8');
  const { data, body } = parsePost(source);

  if (data.draft === 'true') {
    console.error(`Skipping ${slug}: marked as draft.`);
    continue;
  }

  const email = buildEmail({ ...data, slug }, body);

  if (dryRun) {
    const preview = join(tmpdir(), `newsletter-${slug}.html`);
    await writeFile(preview, email.html);
    console.error(`--- ${slug} ---\nSubject: ${email.subject}\n\n${email.text}\n\nHTML preview: ${preview}\n`);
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
