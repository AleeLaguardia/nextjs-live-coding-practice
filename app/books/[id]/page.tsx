import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { AddToListButton } from '@/components/AddToListButton';
import { Rating } from '@/components/Rating';
import { StaffPickBadge } from '@/components/StaffPickBadge';
import { getBookById } from '@/lib/catalog';
import { isStaffPick } from '@/lib/staff-picks';

type Props = { params: Promise<{ id: string }> };

// generateMetadata and the page both need the book: dedupe within one request.
const getBook = cache(getBookById);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const book = await getBook(id);
  return { title: book ? book.title : 'Book not found' };
}

export default async function BookPage({ params }: Props) {
  const { id } = await params;
  const book = await getBook(id);
  if (!book) notFound();

  return (
    <article className="detail">
      <p>
        <Link href="/books">← Back to catalog</Link>
      </p>
      <p className="genre">
        {book.genre} {isStaffPick(book.id) && <StaffPickBadge />}
      </p>
      <h1>{book.title}</h1>
      <p className="muted">
        by {book.author} · {book.year} · {book.pages} pages
      </p>
      <Rating value={book.rating} />
      <p>{book.description}</p>
      <AddToListButton book={book} />
    </article>
  );
}
