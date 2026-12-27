import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { listBooks } from '../lib/books';

export async function GET(context: APIContext) {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  // listBooks() keeps drafts in dev; the feed never does.
  const books = (await listBooks()).filter(({ data }) => !data.draft);
  const items = [
    ...posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: `/writing/${post.id}/`,
    })),
    ...books.map((book) => ({
      title: book.data.title,
      description: `by ${book.data.authors.join(', ')}`,
      pubDate: book.data.finishedDate,
      link: `/books/${book.id}/`,
    })),
  ].sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());

  return rss({
    title: 'Miquel Arranz',
    description: 'Engineering leader based in Barcelona. Writing about software, teams, and building things that last.',
    site: context.site!,
    items,
    customData: `<language>en-gb</language>`,
  });
}
