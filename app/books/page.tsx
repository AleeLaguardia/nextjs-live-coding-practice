import type { Metadata } from 'next';
import Link from 'next/link';
import { BookCard } from '@/components/BookCard';
import { CatalogFilters } from '@/components/CatalogFilters';
import { Pagination } from '@/components/Pagination';
import { getAllBooks, getGenres } from '@/lib/catalog';
import { parseCatalogQuery, queryBooks, type SearchParams } from '@/lib/catalog-query';

export const metadata: Metadata = { title: 'Catalog' };

export default async function CatalogPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = parseCatalogQuery(await searchParams);
  const [books, genres] = await Promise.all([getAllBooks(), getGenres()]);
  const result = queryBooks(books, query);
  const filtered = Boolean(query.q || query.genre);

  return (
    <>
      <h1>Catalog</h1>
      {/* key: remount the uncontrolled inputs when the URL changes (back/forward) */}
      <CatalogFilters key={`${query.q}|${query.genre}`} q={query.q} genre={query.genre} genres={genres} />

      <p className="muted" role="status">
        {result.total === 1 ? '1 book' : `${result.total} books`}
        {filtered && ' match your filters'}
      </p>

      {result.items.length === 0 ? (
        <p className="empty">
          No books match your filters. <Link href="/books">Clear filters</Link>
        </p>
      ) : (
        <div className="grid">
          {result.items.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}

      <Pagination q={query.q} genre={query.genre} page={result.page} totalPages={result.totalPages} />
    </>
  );
}
