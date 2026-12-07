#!/usr/bin/env node
// Create a Buttondown draft email (short note + link) for one or more posts.
//
// Usage:
//   node scripts/newsletter-draft.mjs <slug> [<slug>...]
//   node scripts/newsletter-draft.mjs --dry-run <slug>
//
// Env:
//   BUTTONDOWN_API_KEY  required unless --dry-run
//
// Prints a JSON array to stdout: [{ slug, title, id, url }] (url = Buttondown
// edit page for the draft). Posts marked `draft: true` are skipped.

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const SITE = 'https://miquelarranz.com';
const POSTS_DIR = 'src/content/posts';
const API = 'https://api.buttondown.com/v1/emails';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const slugs = args.filter((a) => !a.startsWith('--'));

if (slugs.length === 0) {
  console.error('Usage: node scripts/newsletter-draft.mjs [--dry-run] <slug> [<slug>...]');
  process.exit(1);
}

const apiKey = process.env.BUTTONDOWN_API_KEY;
if (!dryRun && !apiKey) {
  console.error('BUTTONDOWN_API_KEY is not set.');
  process.exit(1);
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
  const text = [
    'Hi,',
    '',
    note,
    '',
    url,
    '',
    'Cheers,',
    'Miquel',
  ].join('\n');
  return { subject: title, body: text, description };
}

async function createDraft(email) {
  const res = await fetch(API, {
    method: 'POST',
    headers: {
      Authorization: `Token ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      subject: email.subject,
      body: email.body,
      description: email.description,
      status: 'draft',
    }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Buttondown API ${res.status}: ${text}`);
  return JSON.parse(text);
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
    console.error(`--- ${slug} ---\nSubject: ${email.subject}\n\n${email.body}\n`);
    results.push({ slug, title: data.title, id: null, url: null });
    continue;
  }

  const created = await createDraft(email);
  results.push({
    slug,
    title: data.title,
    id: created.id,
    url: `https://buttondown.com/emails/${created.id}`,
  });
  console.error(`Created draft for ${slug}: ${created.id}`);
}

console.log(JSON.stringify(results));
