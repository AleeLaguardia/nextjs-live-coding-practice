'use client';

import type { Book } from '@/lib/types';
import { useReadingList } from './ReadingListProvider';

export function AddToListButton({ book }: { book: Book }) {
  const { has, add, remove } = useReadingList();
  const onList = has(book.id);

  return (
    <button
      type="button"
      className={onList ? 'button button-secondary' : 'button'}
      onClick={() => (onList ? remove(book.id) : add(book))}
    >
      {onList ? 'On your list ✓' : 'Add to reading list'}
    </button>
  );
}
