import type { Book } from './types';

export interface ReadingListEntry {
  id: string;
  title: string;
  author: string;
  pages: number;
  note: string;
  addedAt: number;
}

export type ReadingListAction =
  | { type: 'load'; items: ReadingListEntry[] }
  | { type: 'add'; book: Book; addedAt: number }
  | { type: 'remove'; id: string }
  | { type: 'updateNote'; id: string; note: string };

/**
 * Pure state transitions for the reading list. Every branch returns a new
 * array (or the same reference when nothing changed) and never mutates `state`.
 */
export function readingListReducer(state: ReadingListEntry[], action: ReadingListAction): ReadingListEntry[] {
  switch (action.type) {
    case 'load':
      return action.items;
    case 'add': {
      if (state.some((entry) => entry.id === action.book.id)) return state;
      const { id, title, author, pages } = action.book;
      return [...state, { id, title, author, pages, note: '', addedAt: action.addedAt }];
    }
    case 'remove':
      return state.filter((entry) => entry.id !== action.id);
    case 'updateNote':
      return state.map((entry) => (entry.id === action.id ? { ...entry, note: action.note } : entry));
  }
}

export type SortKey = 'added' | 'title' | 'pages';

export const PAGES_PER_HOUR = 40;

export function sortEntries(entries: ReadingListEntry[], sortBy: SortKey): ReadingListEntry[] {
  const copy = [...entries];
  switch (sortBy) {
    case 'title':
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case 'pages':
      return copy.sort((a, b) => a.pages - b.pages);
    default:
      return copy.sort((a, b) => a.addedAt - b.addedAt);
  }
}

export function totalPages(entries: ReadingListEntry[]): number {
  return entries.reduce((sum, entry) => sum + entry.pages, 0);
}
