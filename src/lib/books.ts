import { getCollection } from 'astro:content';

/** Books, newest finished first. Drafts are only included outside production. */
export async function listBooks() {
  const books = await getCollection('books', ({ data }) => {
    return import.meta.env.PROD ? !data.draft : true;
  });
  return books.sort((a, b) => b.data.finishedDate.valueOf() - a.data.finishedDate.valueOf());
}
