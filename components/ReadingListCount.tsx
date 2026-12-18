'use client';

import Link from 'next/link';
import { useReadingList } from './ReadingListProvider';

export function ReadingListCount() {
  const { items } = useReadingList();

  return (
    <Link href="/reading-list" className="nav-link">
      Reading list <span className="count">{items.length}</span>
    </Link>
  );
}
