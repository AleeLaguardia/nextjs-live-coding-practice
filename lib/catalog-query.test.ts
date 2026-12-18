import { describe, expect, it } from 'vitest';
import data from '@/data/books.json';
import { catalogHref, parseCatalogQuery, queryBooks } from './catalog-query';
import type { Book } from './types';

const books = data as Book[];

describe('parseCatalogQuery', () => {
  it('defaults everything', () => {
    expect(parseCatalogQuery({})).toEqual({ q: '', genre: '', page: 1 });
  });

  it('trims text and takes the first value of repeated params', () => {
    expect(parseCatalogQuery({ q: ['  dune ', 'x'], genre: ' Fantasy ' })).toEqual({ q: 'dune', genre: 'Fantasy', page: 1 });
  });

  it.each(['abc', '-3', '0', '1.5', '2abc', ''])('falls back to page 1 for %j', (page) => {
    expect(parseCatalogQuery({ page }).page).toBe(1);
  });
});

describe('queryBooks', () => {
  it('paginates 12 per page', () => {
    const result = queryBooks(books, { q: '', genre: '', page: 3 });
    expect(result).toMatchObject({ page: 3, total: 30, totalPages: 3 });
    expect(result.items).toHaveLength(6);
  });

  it('matches title or author, case-insensitively', () => {
    expect(queryBooks(books, { q: 'LE GUIN', genre: '', page: 1 }).items.map((b) => b.title)).toEqual([
      'The Left Hand of Darkness',
      'A Wizard of Earthsea',
    ]);
    expect(queryBooks(books, { q: 'dune', genre: '', page: 1 }).total).toBe(1);
  });

  it('combines search and genre', () => {
    const result = queryBooks(books, { q: 'le guin', genre: 'Fantasy', page: 1 });
    expect(result.items.map((b) => b.title)).toEqual(['A Wizard of Earthsea']);
  });

  it('clamps a page past the end', () => {
    expect(queryBooks(books, { q: '', genre: '', page: 999 }).page).toBe(3);
  });

  it('returns page 1 of 1 when nothing matches', () => {
    expect(queryBooks(books, { q: 'zzz', genre: '', page: 4 })).toMatchObject({ items: [], page: 1, totalPages: 1, total: 0 });
  });
});

describe('catalogHref', () => {
  it('omits defaults', () => {
    expect(catalogHref({})).toBe('/books');
    expect(catalogHref({ q: 'le guin', genre: 'Fantasy', page: 2 })).toBe('/books?q=le+guin&genre=Fantasy&page=2');
  });
});
