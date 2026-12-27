import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import satori, { type Font } from 'satori';
import { Resvg } from '@resvg/resvg-js';
import fs from 'node:fs';
import path from 'node:path';
import { listBooks } from '../../lib/books';

// Satori cannot read WOFF2, the only format in the site's font package, so the
// images use the WOFF files of an older release, installed under an alias.
const fontDir = path.join(process.cwd(), 'node_modules/@fontsource/atkinson-hyperlegible-next-woff/files');

// A missing file throws, which fails the build.
function loadFont(subset: 'latin' | 'latin-ext', weight: 400 | 600): Font {
  return {
    // One family per subset: satori falls back to the next family for missing glyphs.
    name: subset,
    data: fs.readFileSync(path.join(fontDir, `atkinson-hyperlegible-next-${subset}-${weight}-normal.woff`)),
    weight,
    style: 'normal',
  };
}

let fonts: Font[] | null = null;
function getFonts(): Font[] {
  fonts ??= (['latin', 'latin-ext'] as const).flatMap((subset) => [loadFont(subset, 400), loadFont(subset, 600)]);
  return fonts;
}

// Light theme tokens from src/styles/global.css
const bg = '#ededeb';
const text = '#1d1d1b';
const muted = '#585855';
const accent = '#1e6b43';

function div(style: Record<string, string | number>, children: unknown) {
  return { type: 'div', props: { style, children } };
}

// Cuts text off with an ellipsis after `lines` lines, so it stays inside the image.
function clamp(lines: number) {
  return { display: 'block', lineClamp: lines, wordBreak: 'break-word' };
}

function ogHtml(title: string, description: string) {
  return div(
    {
      width: '1200px',
      height: '630px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '72px',
      background: bg,
      color: text,
      fontFamily: 'latin, latin-ext',
    },
    [
      div({ fontSize: '28px' }, 'Miquel Arranz'),
      div({ display: 'flex', flexDirection: 'column' }, [
        div(
          {
            ...clamp(3),
            // Smaller for long titles, so three lines and the description still fit.
            fontSize: title.length > 60 ? '54px' : '66px',
            fontWeight: 600,
            lineHeight: 1.1,
            letterSpacing: '-0.02em',
            maxWidth: '980px',
          },
          title,
        ),
        div(
          { ...clamp(3), fontSize: '28px', color: muted, lineHeight: 1.65, marginTop: '22px', maxWidth: '920px' },
          description,
        ),
      ]),
      div({ fontSize: '24px', color: accent }, 'miquelarranz.com'),
    ],
  );
}

export async function getStaticPaths() {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  // Books show their authors where posts show the description.
  const books = await listBooks();
  return [
    ...posts.map((post) => ({
      params: { slug: post.id },
      props: { title: post.data.title, description: post.data.description },
    })),
    ...books.map((book) => ({
      params: { slug: `books/${book.id}` },
      props: { title: book.data.title, description: book.data.authors.join(', ') },
    })),
  ];
}

export async function GET({ props }: APIContext) {
  const { title, description } = props as { title: string; description: string };

  const svg = await satori(ogHtml(title, description) as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    fonts: getFonts(),
  });

  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } });
  const pngData = resvg.render().asPng();

  return new Response(new Uint8Array(pngData), {
    headers: { 'Content-Type': 'image/png' },
  });
}
