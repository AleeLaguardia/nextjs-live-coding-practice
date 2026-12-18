import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Book } from '@/lib/types';
import { BookCard } from './BookCard';
import { ReadingListProvider } from './ReadingListProvider';

const book: Book = {
  id: '6',
  title: 'Dune',
  author: 'Frank Herbert',
  genre: 'Science Fiction',
  year: 1965,
  pages: 688,
  rating: 4.5,
  featured: true,
  description: 'Politics, ecology and prophecy on the desert planet Arrakis.',
};

function renderCard() {
  return render(
    <ReadingListProvider>
      <BookCard book={book} />
    </ReadingListProvider>,
  );
}

describe('BookCard', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('links to the book detail page', () => {
    renderCard();
    expect(screen.getByRole('link', { name: 'Dune' })).toHaveAttribute('href', '/books/6');
    expect(screen.getByText(/Frank Herbert/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add to reading list' })).toBeInTheDocument();
  });

  it('shows the staff pick badge based on server config (SHELF-105)', () => {
    vi.stubEnv('STAFF_PICK_IDS', '3, 6');
    renderCard();
    expect(screen.getByRole('button', { name: '★ Staff pick' })).toBeInTheDocument();
  });

  it('hides the badge for other books', () => {
    vi.stubEnv('STAFF_PICK_IDS', '3');
    renderCard();
    expect(screen.queryByRole('button', { name: '★ Staff pick' })).not.toBeInTheDocument();
  });
});
