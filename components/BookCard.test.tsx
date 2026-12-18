import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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

describe('BookCard', () => {
  it('links to the book detail page', () => {
    render(
      <ReadingListProvider>
        <BookCard book={book} />
      </ReadingListProvider>,
    );

    expect(screen.getByRole('link', { name: 'Dune' })).toHaveAttribute('href', '/books/6');
    expect(screen.getByText(/Frank Herbert/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add to reading list' })).toBeInTheDocument();
  });
});
