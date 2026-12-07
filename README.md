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

## Development

```bash
npm run dev      # localhost:4321
npm run build    # production build
npm run preview  # preview production build locally
npx astro check  # TypeScript type check
```

## Deploy

Connected to Netlify. Push to `main` = deploy. Domain: `miquelarranz.com`.

## Newsletter (Resend)

- Subscribe form: `src/components/Subscribe.astro` posts to `/api/subscribe`
  (Netlify Function). It emails a confirmation link; `/api/confirm` then adds
  the address to the newsletter segment in Resend (double opt-in). Code in `netlify/`.
- When a PR that **adds** a post in `src/content/posts/` is merged to `main`,
  the `Newsletter draft` GitHub Action creates a Resend broadcast draft (short
  note, plain link, sign-off) and comments on the PR with a link to send it.
- To write the note yourself, add `newsletter: "..."` to the post's frontmatter.
- Netlify env vars: `RESEND_API_KEY`, `RESEND_SEGMENT_ID`, `NEWSLETTER_SECRET`
  (any long random string). GitHub secrets: `RESEND_API_KEY`, `RESEND_SEGMENT_ID`.
- Before sending a broadcast to everyone, use **Test email** in Resend's
  broadcast editor to send it only to yourself.
- Sender is set in `netlify/lib/newsletter.mjs` (`FROM`); its domain must be
  verified in Resend.
- Manual: run the workflow with slugs, or locally
  `node scripts/newsletter-draft.mjs --dry-run <slug>`.
