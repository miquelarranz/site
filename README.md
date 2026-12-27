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

1. Create `src/content/books/your-slug.mdx`. The file name is the URL: `/books/your-slug`. Start from `example-book.mdx`:

```mdx
---
title: "Book title"
authors: ["Author name"]
finishedDate: 2026-09-05
learnings:
  - "First thing you took from it."
tags: ["leadership"]
draft: true
---

Your review here.
```

2. Preview it with `npm run dev`, which shows drafts.

3. To publish, set `draft: false` (or delete the line), run `git add . && git commit -m "book: your title"` and push to `main`.

| Field | Required | What it is |
| --- | --- | --- |
| `title` | yes | Book title. |
| `authors` | yes | List of names, at least one. Also the book page's description for search and link previews, and shown under the title on its preview image. |
| `finishedDate` | yes | Date you finished the book, as `YYYY-MM-DD` without quotes. Books are listed newest first. |
| `learnings` | yes | List of takeaways, at least one. |
| `tags` | no | List of words. Stored but no tag pages yet. |
| `draft` | no | `true` shows the book in dev and leaves it out of the production build. Defaults to `false`. |

The build fails naming any required field that is missing. The text below the frontmatter is the review; leave it empty and the book page has no "Review" section. Pages and feeds list books with `listBooks()` from `src/lib/books.ts`. Each book page links to the older and newer book by `finishedDate`. The RSS feed includes published books (`by <authors>` as the description, `finishedDate` as the date).

**Books send no newsletter email.** The `Newsletter draft` GitHub Action only looks at new files in `src/content/posts/`.

**Until the first book is published, the books section (the `/books` page and its header link) stays hidden in production.** `/books` redirects to the home page and is left out of the sitemap. The section appears with the first non-draft book.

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
