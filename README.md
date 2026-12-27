# miquelarranz.com

Personal writing site. Built with Astro 5, TypeScript, Tailwind CSS v4, and MDX.

## How to add a post

1. Create `src/content/posts/your-slug.mdx` with this frontmatter:

```mdx
---
title: "Your title"
description: "One-sentence summary used in OG images and RSS."
pubDate: 2026-09-05
---

Your content here.
```

2. Run `git add . && git commit -m "post: your title"` and push to `main`.

3. Netlify builds automatically. Live in ~30 seconds.

**Optional frontmatter fields:**
- `updatedDate: 2026-09-10` — shows "Updated" date on the post
- `draft: true` — visible in dev, excluded from production build
- `tags: ["engineering", "teams"]` — stored but no tag pages yet

## How to add a book

Create `src/content/books/your-slug.mdx`. Start from `example-book.mdx`:

```mdx
---
title: "Book title"
authors: ["Author name"]
verdict: "One-line verdict."
finishedDate: 2026-09-05
learnings:
  - "First thing you took from it."
tags: ["leadership"]
draft: true
---

Your notes here.
```

All fields except `tags` and `draft` are required, and the build fails naming the one that is missing. Write `finishedDate` without quotes. `draft: true` works as it does for posts. Pages and feeds list books with `listBooks()` from `src/lib/books.ts`, newest finished first. Each book has its own page at `/books/<slug>`. The text below the frontmatter is the review; leave it empty and the page has no "Review" section. The RSS feed includes published books (`by <authors>` as the description, `finishedDate` as the date).

## Development

```bash
npm run dev      # localhost:4321
npm run build    # production build
npm run preview  # preview production build locally
npx astro check  # TypeScript type check
```

See [docs/verify.md](docs/verify.md) for ports, background mode, and light/dark/phone screenshots.

## Deploy

Connected to Netlify. Push to `main` = deploy. Domain: `miquelarranz.com`.

## Analytics

GoatCounter (cookieless) plus Google Search Console. What is tracked, event names, troubleshooting and the monthly AEO routine: [docs/analytics.md](docs/analytics.md).

## Newsletter (Resend)

- Subscribe form: `src/components/Subscribe.astro` posts to `/api/subscribe`
  (Netlify Function). It emails a confirmation link; `/api/confirm` then adds
  the address to the newsletter segment in Resend (double opt-in). Code in `netlify/`.
- When a PR that **adds** a post in `src/content/posts/` is merged to `main`,
  the `Newsletter draft` GitHub Action creates a Resend broadcast draft (greeting,
  the post's opening paragraph, link, sign-off) and comments on the PR with a link to send it.
- The email uses the post's first paragraph as the hook; add `newsletter: "..."` to the
  frontmatter to use your own words instead. Edit or send the draft in Resend's
  Broadcasts editor.
- Netlify env vars: `RESEND_API_KEY`, `RESEND_SEGMENT_ID`, `NEWSLETTER_SECRET`
  (any long random string), plus the Cloudflare Turnstile bot check:
  `PUBLIC_TURNSTILE_SITE_KEY` (used at build time) and `TURNSTILE_SECRET_KEY`.
  Without them the form works but has no bot check beyond the honeypot. GitHub secrets: `RESEND_API_KEY`, `RESEND_SEGMENT_ID`.
- Before sending a broadcast to everyone, use **Test email** in Resend's
  broadcast editor to send it only to yourself.
- Sender is set in `netlify/lib/newsletter.mjs` (`FROM`); its domain must be
  verified in Resend.
- Manual: run the workflow with slugs, or locally
  `node scripts/newsletter-draft.mjs --dry-run <slug>`.
