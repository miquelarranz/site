# Verifying a change locally

How to run the site and look at it in a browser, in light and dark mode and at phone width. Every command below exists in `package.json` or the Astro CLI (v7.3.1 installed).

## Setup

Node `>=22.12.0` (Netlify uses 22). From the repo root:

```bash
npm ci
```

## Run it

Static Astro site, no backend and no env vars. Two ways to serve it:

| What | Command | URL |
| --- | --- | --- |
| Dev server (hot reload, drafts visible) | `npm run dev` | http://localhost:4321 |
| Production build, served | `npm run build && npm run preview` | http://localhost:4321 |

Port 4321 is the default. Change it with `npm run dev -- --port 4400`. If the port is taken, Astro picks the next free one and prints it.

### Background mode (agents)

When an AI agent is detected, `astro dev` refuses to run in the foreground and starts in the background itself. `AGENTS.md` asks for background mode explicitly:

```bash
npx astro dev --background
npx astro dev status
npx astro dev logs          # add --follow to tail; the log file is .astro/dev.log
npx astro dev stop
```

Stop only a server you started.

### Other checks

```bash
npm run build       # writes dist/; also builds the OG images (src/pages/og/[...slug].png.ts)
npx astro check     # TypeScript / Astro type check
```

There is no lint or test script.

### Gotchas

- **Nested git worktrees.** A checkout under another checkout's `.claude/worktrees/` (here `/home/miquelarranz/code/site/.claude/worktrees/<name>`) fails `dev`, `build` and `astro check` with `Tsconfig not found astro/tsconfigs/strict`. Vite also reads the parent checkout's `tsconfig.json`, and that checkout has no `node_modules`. The same commit builds fine in a copy outside the parent. Either run `npm ci` in the parent checkout or work outside it.
- **Existing `astro check` errors.** On a clean checkout `npx astro check` reports 2 errors, both in `src/components/ThemeToggle.astro` (HTMLElement to SVGElement casts). `npm run build` passes. Do not "fix" the tsconfig `extends` to `strict.json`: that made `astro check` worse (25 errors, modules not found).

## Pages worth opening

- `/`: home, post list
- `/writing`: all posts; `/writing/<slug>`: one post (`src/content/posts/<slug>.mdx`)
- `/books`: book list; `/books/<slug>`: one book (`src/content/books/<slug>.mdx`). With no published book, the production build redirects `/books` to `/` and has no book pages, so use `dev` to see the `example-book` draft
- `/now`, `/404` (any unknown URL), `/subscribe/check-email`, `/subscribe/confirmed`, `/subscribe/error`
- `/rss.xml`, `/og/<slug>.png` (OG image per post), `/og/books/<slug>.png` (per book)

`draft: true` posts show in dev and are left out of the production build (`build` / `preview`), so use `preview` to check what will really ship.

## Light and dark mode

Dark mode is a `.dark` class on `<html>`. An inline script in `src/components/BaseHead.astro` sets it before first paint from `localStorage.theme` (`'dark'` or `'light'`), falling back to the OS `prefers-color-scheme`. The sun/moon button (`ThemeToggle.astro`) flips it.

To force a theme in the browser console:

```js
localStorage.setItem('theme', 'dark');  location.reload();   // dark
localStorage.setItem('theme', 'light'); location.reload();   // light
localStorage.removeItem('theme');       location.reload();   // follow the OS
```

Expected colours (from `src/styles/global.css`):

| Token | Light | Dark |
| --- | --- | --- |
| background | `#ededeb` | `#171717` |
| text | `#1d1d1b` | `#ececec` |
| muted | `#585855` | `#a0a0a0` |
| rule | `#d9d9d5` | `#2e2e2e` |
| accent | `#1e6b43` | `#7fd3a3` |
| tint | `#dde8df` | `#1d2d23` |
| field-edge | `#6a9a7e` | `#46795a` |
| on-accent | `#ffffff` | `#0f1a14` |

Text is Atkinson Hyperlegible Next everywhere except code, which is monospace. Fonts are served from the site; check the network list for no third-party font host.

## Phone width

The layout is a single column (`.container`, max 693px, 1.5rem gutters). Check at **390 × 844** (iPhone 14) and, if you touched anything wide such as code blocks or tables, at 320 wide. Look for horizontal scroll, overflowing code blocks and wrapped header links.

## Screenshots

### With Chrome DevTools MCP (agents)

1. `new_page` / `navigate_page` to `http://localhost:4321/<path>`.
2. `resize_page` to 390 × 844 for phone, or about 1280 × 800 for desktop.
3. Set the theme with `evaluate_script`, using the console snippets above, then reload. Alternatively, `emulate` with a colour-scheme of dark or light and clear `localStorage.theme` first, because a stored value wins over the OS setting.
4. `take_screenshot`.
5. `list_console_messages` should show no errors.

Take the same page in the four combinations: light/desktop, dark/desktop, light/phone, dark/phone.

### With headless Chrome (no MCP)

`google-chrome` is on this machine:

```bash
google-chrome --headless=new --hide-scrollbars --window-size=390,844 \
  --screenshot=/tmp/home-phone-light.png http://localhost:4321/
```

Headless Chrome on its own cannot set `localStorage`, so it only gives the light theme. Use the MCP route for dark.

## Before handing over

- `npm run build` succeeds.
- `npx astro check` has no errors.
- Screenshots of any page you changed in light and dark at phone width, no console errors.
- Say what you did not look at.
