import Link from 'next/link';
import { catalogHref } from '@/lib/catalog-query';

interface Props {
  q: string;
  genre: string;
  page: number;
  totalPages: number;
}

export function Pagination({ q, genre, page, totalPages }: Props) {
  if (totalPages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Pagination">
      {page > 1 ? (
        <Link href={catalogHref({ q, genre, page: page - 1 })} rel="prev">
          ← Previous
        </Link>
      ) : (
        <span className="muted" aria-hidden="true">
          ← Previous
        </span>
      )}
      <span aria-current="page">
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? (
        <Link href={catalogHref({ q, genre, page: page + 1 })} rel="next">
          Next →
        </Link>
      ) : (
        <span className="muted" aria-hidden="true">
          Next →
        </span>
      )}
    </nav>
  );
}
