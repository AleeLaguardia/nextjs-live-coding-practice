import { render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import data from '@/data/books.json';
import type { Book } from '@/lib/types';
import { AddToListButton } from './AddToListButton';
import { ReadingListCount } from './ReadingListCount';
import { ReadingListPanel } from './ReadingListPanel';
import { ReadingListProvider, STORAGE_KEY } from './ReadingListProvider';

const books = data as Book[];
const byId = (id: string) => books.find((book) => book.id === id)!;

describe('AddToListButton (SHELF-101)', () => {
  it('updates the button and the header counter immediately', async () => {
    const user = userEvent.setup();
    render(
      <ReadingListProvider>
        <ReadingListCount />
        <AddToListButton book={byId('6')} />
      </ReadingListProvider>,
    );

    await user.click(await screen.findByRole('button', { name: 'Add to reading list' }));

    expect(screen.getByRole('button', { name: 'On your list ✓' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /reading list/i })).toHaveTextContent('1');
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY)!)).toHaveLength(1);
  });
});

describe('ReadingListPanel', () => {
  function seed() {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(
        ['6', '8', '13'].map((id, index) => {
          const { title, author, pages } = byId(id);
          return { id, title, author, pages, note: '', addedAt: index };
        }),
      ),
    );
  }

  it('keeps each note with its book after removing one (SHELF-102)', async () => {
    seed();
    const user = userEvent.setup();
    render(
      <ReadingListProvider>
        <ReadingListPanel />
      </ReadingListProvider>,
    );

    await user.type(await screen.findByLabelText('Note for Dune'), 'note for Dune');
    await user.type(screen.getByLabelText('Note for Project Hail Mary'), 'note for Hail Mary');
    await user.tab();

    await user.click(screen.getByRole('button', { name: 'Remove Dune from reading list' }));

    expect(screen.queryByLabelText('Note for Dune')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Note for Project Hail Mary')).toHaveValue('note for Hail Mary');
    expect(screen.getByLabelText('Note for Piranesi')).toHaveValue('');
  });

  it('never shows the empty state while the list has books (SHELF-106)', async () => {
    seed();
    render(
      <ReadingListProvider>
        <ReadingListPanel />
      </ReadingListProvider>,
    );

    const list = await screen.findByRole('list');
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByText(/3 books · 1456 pages/)).toBeInTheDocument();
    expect(screen.queryByText(/reading list is empty/i)).not.toBeInTheDocument();
  });

  it('renders the same markup on the server and in the first client render (SHELF-104)', () => {
    seed();
    // jsdom has `window` and localStorage, so a `typeof window` check would read the
    // stored list here and produce markup the real server never could.
    const html = renderToString(
      <ReadingListProvider>
        <ReadingListCount />
        <ReadingListPanel />
      </ReadingListProvider>,
    );
    expect(html).toContain('–');
    expect(html).toContain('Loading your reading list');
    expect(html).not.toContain('Dune');
  });
});
