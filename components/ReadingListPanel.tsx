'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { PAGES_PER_HOUR, type SortKey, sortEntries, totalPages } from '@/lib/reading-list';
import { useReadingList } from './ReadingListProvider';

export function ReadingListPanel() {
  const { items, hydrated, remove, updateNote } = useReadingList();
  const [sortBy, setSortBy] = useState<SortKey>('added');

  // Derived from props/state: compute during render, no effect, no extra state.
  const visible = useMemo(() => sortEntries(items, sortBy), [items, sortBy]);
  const pages = totalPages(items);

  if (!hydrated) {
    return <p className="muted">Loading your reading list…</p>;
  }

  if (visible.length === 0) {
    return (
      <p className="empty">
        Your reading list is empty. <Link href="/books">Browse the catalog</Link> to add some books.
      </p>
    );
  }

  return (
    <div className="panel">
      <div className="toolbar">
        <label>
          Sort by{' '}
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value as SortKey)}>
            <option value="added">Date added</option>
            <option value="title">Title</option>
            <option value="pages">Length</option>
          </select>
        </label>
        <p className="muted">
          {visible.length} books · {pages} pages · about {Math.ceil(pages / PAGES_PER_HOUR)} hours
        </p>
      </div>

      <ul className="reading-list">
        {visible.map((entry) => (
          <li key={entry.id} className="reading-item">
            <div className="reading-item-head">
              <div>
                <strong>{entry.title}</strong> <span className="muted">by {entry.author}</span>
              </div>
              <button
                type="button"
                className="remove"
                aria-label={`Remove ${entry.title} from reading list`}
                onClick={() => remove(entry.id)}
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>
            <label htmlFor={`note-${entry.id}`} className="visually-hidden">
              Note for {entry.title}
            </label>
            <textarea
              id={`note-${entry.id}`}
              className="note"
              rows={2}
              placeholder="Why do you want to read this?"
              defaultValue={entry.note}
              onBlur={(event) => updateNote(entry.id, event.target.value)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
