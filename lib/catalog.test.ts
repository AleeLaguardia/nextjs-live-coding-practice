import { describe, expect, it } from 'vitest';
import { getAllBooks, getBookById, getFeaturedBooks, getGenres } from './catalog';

describe('catalog', () => {
  it('returns every book', async () => {
    const books = await getAllBooks();
    expect(books).toHaveLength(30);
  });

  it('finds a book by id', async () => {
    const book = await getBookById('6');
    expect(book?.title).toBe('Dune');
  });

  it('returns undefined for an unknown id', async () => {
    expect(await getBookById('does-not-exist')).toBeUndefined();
  });

  it('only returns featured books', async () => {
    const featured = await getFeaturedBooks();
    expect(featured.length).toBeGreaterThan(0);
    expect(featured.every((book) => book.featured)).toBe(true);
  });

  it('returns unique, sorted genres', async () => {
    const genres = await getGenres();
    expect(genres).toEqual([...new Set(genres)].sort());
    expect(genres).toContain('Fantasy');
  });
});
