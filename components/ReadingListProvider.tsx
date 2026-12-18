'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { type ReadingListEntry, readingListReducer } from '@/lib/reading-list';
import type { Book } from '@/lib/types';

export type { ReadingListEntry };

interface ReadingListContextValue {
  items: ReadingListEntry[];
  /** false during SSR and the first client render, until localStorage has been read */
  hydrated: boolean;
  has: (id: string) => boolean;
  add: (book: Book) => void;
  remove: (id: string) => void;
  updateNote: (id: string, note: string) => void;
}

const ReadingListContext = createContext<ReadingListContextValue | null>(null);

export const STORAGE_KEY = 'shelfie:reading-list:v1';

function readStoredList(): ReadingListEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ReadingListEntry[]) : [];
  } catch {
    return [];
  }
}

export function ReadingListProvider({ children }: { children: React.ReactNode }) {
  // Start with the same value on the server and in the first client render,
  // so hydration matches. Browser-only data is loaded after mount.
  const [items, dispatch] = useReducer(readingListReducer, []);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    dispatch({ type: 'load', items: readStoredList() });
    setHydrated(true);
  }, []);

  useEffect(() => {
    // Don't overwrite what's stored with the initial [] before we've read it.
    if (hydrated) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const has = useCallback((id: string) => items.some((entry) => entry.id === id), [items]);
  const add = useCallback((book: Book) => dispatch({ type: 'add', book, addedAt: Date.now() }), []);
  const remove = useCallback((id: string) => dispatch({ type: 'remove', id }), []);
  const updateNote = useCallback((id: string, note: string) => dispatch({ type: 'updateNote', id, note }), []);

  const value = useMemo(
    () => ({ items, hydrated, has, add, remove, updateNote }),
    [items, hydrated, has, add, remove, updateNote],
  );

  return <ReadingListContext.Provider value={value}>{children}</ReadingListContext.Provider>;
}

export function useReadingList(): ReadingListContextValue {
  const context = useContext(ReadingListContext);
  if (!context) throw new Error('useReadingList must be used inside <ReadingListProvider>');
  return context;
}
