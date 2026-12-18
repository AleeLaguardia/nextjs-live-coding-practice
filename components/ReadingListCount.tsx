'use client';

import Link from 'next/link';
import { useReadingList } from './ReadingListProvider';

export function ReadingListCount() {
  const { items, hydrated } = useReadingList();

  return (
    <Link href="/reading-list" className="nav-link">
      Reading list{' '}
      <span className="count" aria-label={hydrated ? `${items.length} books` : undefined}>
        {hydrated ? items.length : '–'}
      </span>
    </Link>
  );
}
