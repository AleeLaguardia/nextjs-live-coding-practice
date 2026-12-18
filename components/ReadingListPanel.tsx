'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { type ReadingListEntry, useReadingList } from './ReadingListProvider';

type SortKey = 'added' | 'title' | 'pages';

const PAGES_PER_HOUR = 40;

function sortEntries(entries: ReadingListEntry[], sortBy: SortKey): ReadingListEntry[] {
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

export function ReadingListPanel() {
  const { items, remove, updateNote } = useReadingList();
  const [sortBy, setSortBy] = useState<SortKey>('added');
  const [visible, setVisible] = useState<ReadingListEntry[]>([]);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    setVisible(sortEntries(items, sortBy));
    setTotalPages(items.reduce((sum, entry) => sum + entry.pages, 0));
  }, [items, sortBy]);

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
          {visible.length} books · {totalPages} pages · about {Math.ceil(totalPages / PAGES_PER_HOUR)} hours
        </p>
      </div>

      <ul className="reading-list">
        {visible.map((entry, index) => (
          <li key={index} className="reading-item">
            <div className="reading-item-head">
              <div>
                <strong>{entry.title}</strong> <span className="muted">by {entry.author}</span>
              </div>
              <span className="remove" title="Remove" onClick={() => remove(entry.id)}>
                ×
              </span>
            </div>
            <textarea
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
