'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Book } from '@/lib/types';

export interface ReadingListEntry {
  id: string;
  title: string;
  author: string;
  pages: number;
  note: string;
  addedAt: number;
}

interface ReadingListContextValue {
  items: ReadingListEntry[];
  has: (id: string) => boolean;
  add: (book: Book) => void;
  remove: (id: string) => void;
  updateNote: (id: string, note: string) => void;
}

const ReadingListContext = createContext<ReadingListContextValue | null>(null);

export const STORAGE_KEY = 'shelfie:reading-list:v1';

function readStoredList(): ReadingListEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ReadingListEntry[]) : [];
  } catch {
    return [];
  }
}

function toEntry(book: Book): ReadingListEntry {
  return {
    id: book.id,
    title: book.title,
    author: book.author,
    pages: book.pages,
    note: '',
    addedAt: Date.now(),
  };
}

export function ReadingListProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ReadingListEntry[]>(readStoredList);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const has = useCallback((id: string) => items.some((entry) => entry.id === id), [items]);

  const add = useCallback(
    (book: Book) => {
      if (items.some((entry) => entry.id === book.id)) return;
      const next = items;
      next.push(toEntry(book));
      setItems(next);
    },
    [items],
  );

  const remove = useCallback((id: string) => {
    setItems((current) => current.filter((entry) => entry.id !== id));
  }, []);

  const updateNote = useCallback((id: string, note: string) => {
    setItems((current) => current.map((entry) => (entry.id === id ? { ...entry, note } : entry)));
  }, []);

  const value = useMemo(
    () => ({ items, has, add, remove, updateNote }),
    [items, has, add, remove, updateNote],
  );

  return <ReadingListContext.Provider value={value}>{children}</ReadingListContext.Provider>;
}

export function useReadingList(): ReadingListContextValue {
  const context = useContext(ReadingListContext);
  if (!context) throw new Error('useReadingList must be used inside <ReadingListProvider>');
  return context;
}
