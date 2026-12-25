# miquelarranz.com — project conventions

## Stack
Astro 5 + TypeScript strict + Tailwind CSS v4 + MDX. Static output, deployed on Netlify.

## Key rules
- Posts: `src/content/posts/<slug>.mdx`. Slug = URL path (`post.id`, not `post.slug` — Astro 5 Content Layer).
- Import `z` from `zod`, not `astro:content` (deprecated in Astro 5).
- Tailwind: via `@tailwindcss/vite` plugin, NOT `@astrojs/tailwind`.
- Theme tokens: CSS custom properties in `src/styles/global.css`. Dark mode = `.dark` class on `<html>`.
- Layout: `.container` class = max 693px, 1.5rem gutters.
- Fonts: Atkinson Hyperlegible Next for everything (400, 400 italic, 600), from `@fontsource/atkinson-hyperlegible-next`; only code uses `ui-monospace`. Self-hosted — no third-party font requests.
- Colours (light / dark), from `src/styles/global.css`: bg `#ededeb` / `#171717`, text `#1d1d1b` / `#ececec`, muted `#585855` / `#a0a0a0`, rule `#d9d9d5` / `#2e2e2e`, accent (Forest) `#1e6b43` / `#7fd3a3`, tint `#dde8df` / `#1d2d23`, field-edge `#6a9a7e` / `#46795a`, on-accent `#ffffff` / `#0f1a14`. The last three are for the newsletter card.
- Links are accent and underlined; add `.plain` to navigation and post titles. Shared text styles: `.label`, `.meta`.
- OG images: built at compile time via satori + resvg-js in `src/pages/og/[...slug].png.ts`.
- All pages use `src/layouts/BaseLayout.astro`.

---

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
