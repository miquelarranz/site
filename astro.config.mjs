import { existsSync, readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import remarkSimplePlantUML from '@akebifiky/remark-simple-plantuml';

// A page that only redirects (e.g. /books with nothing published) is not listed.
// The sitemap is written after the pages, so their output can be read here.
function isRedirect(page) {
  const file = new URL(`./dist${new URL(page).pathname}index.html`, import.meta.url);
  return existsSync(file) && readFileSync(file, 'utf8').includes('http-equiv="refresh"');
}

export default defineConfig({
  site: 'https://miquelarranz.com',
  integrations: [mdx(), sitemap({ filter: (page) => !page.includes('/subscribe/') && !isRedirect(page) })],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    // remarkPlugins is deprecated in Astro 5 but functional.
    // TODO: migrate to unified() processor API when Astro docs stabilise.
    remarkPlugins: [remarkSimplePlantUML],
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
    },
  },
});
