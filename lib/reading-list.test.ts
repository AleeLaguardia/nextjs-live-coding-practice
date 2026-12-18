import { describe, expect, it } from 'vitest';
import data from '@/data/books.json';
import { type ReadingListEntry, readingListReducer, sortEntries, totalPages } from './reading-list';
import type { Book } from './types';

const [dune, hailMary] = (data as Book[]).filter((book) => book.id === '6' || book.id === '8');

function deepFreeze<T>(value: T): T {
  Object.freeze(value);
  if (value && typeof value === 'object') Object.values(value).forEach((child) => deepFreeze(child));
  return value;
}

const start = deepFreeze<ReadingListEntry[]>([
  { id: '6', title: 'Dune', author: 'Frank Herbert', pages: 688, note: 'spice', addedAt: 1 },
]);

describe('readingListReducer', () => {
  // Frozen input: any accidental mutation throws in strict mode.
  it('adds a book without mutating the previous state', () => {
    const next = readingListReducer(start, { type: 'add', book: hailMary, addedAt: 2 });
    expect(next).not.toBe(start);
    expect(next.map((entry) => entry.id)).toEqual(['6', '8']);
    expect(start).toHaveLength(1);
  });

  it('ignores duplicates and keeps the same reference', () => {
    expect(readingListReducer(start, { type: 'add', book: dune, addedAt: 3 })).toBe(start);
  });

  it('removes a book', () => {
    expect(readingListReducer(start, { type: 'remove', id: '6' })).toEqual([]);
  });

  it('updates a note immutably', () => {
    const next = readingListReducer(start, { type: 'updateNote', id: '6', note: 'desert' });
    expect(next[0].note).toBe('desert');
    expect(start[0].note).toBe('spice');
  });
});

describe('sortEntries / totalPages', () => {
  const entries: ReadingListEntry[] = [
    { id: 'b', title: 'B', author: '', pages: 300, note: '', addedAt: 1 },
    { id: 'a', title: 'A', author: '', pages: 100, note: '', addedAt: 2 },
  ];

  it('sorts without mutating', () => {
    expect(sortEntries(entries, 'title').map((entry) => entry.id)).toEqual(['a', 'b']);
    expect(entries.map((entry) => entry.id)).toEqual(['b', 'a']);
  });

  it('sums pages', () => {
    expect(totalPages(entries)).toBe(400);
  });
});
