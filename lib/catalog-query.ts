import type { Book, Paginated } from './types';

export const PAGE_SIZE = 12;

export interface CatalogQuery {
  q: string;
  genre: string;
  page: number;
}

export type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Turns untrusted URL params into a well-formed query. Never throws. */
export function parseCatalogQuery(params: SearchParams): CatalogQuery {
  const q = (first(params.q) ?? '').trim();
  const genre = (first(params.genre) ?? '').trim();
  const raw = first(params.page) ?? '';
  const page = /^\d+$/.test(raw) && Number(raw) > 0 ? Number(raw) : 1;
  return { q, genre, page };
}

/**
 * Filters by search text (title or author) and genre, then paginates.
 * A page past the end is clamped to the last page.
 */
export function queryBooks(books: Book[], query: CatalogQuery, pageSize = PAGE_SIZE): Paginated<Book> {
  const needle = query.q.toLowerCase();
  const matches = books.filter((book) => {
    if (query.genre && book.genre !== query.genre) return false;
    if (!needle) return true;
    return book.title.toLowerCase().includes(needle) || book.author.toLowerCase().includes(needle);
  });

  const totalPages = Math.max(1, Math.ceil(matches.length / pageSize));
  const page = Math.min(query.page, totalPages);
  const start = (page - 1) * pageSize;

  return {
    items: matches.slice(start, start + pageSize),
    page,
    pageSize,
    total: matches.length,
    totalPages,
  };
}

/** Builds a canonical /books URL, leaving out default values. */
export function catalogHref({ q = '', genre = '', page = 1 }: Partial<CatalogQuery>): string {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (genre) params.set('genre', genre);
  if (page > 1) params.set('page', String(page));
  const search = params.toString();
  return search ? `/books?${search}` : '/books';
}
