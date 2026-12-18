import Link from 'next/link';
import { isStaffPick } from '@/lib/staff-picks';
import type { Book } from '@/lib/types';
import { AddToListButton } from './AddToListButton';
import { Rating } from './Rating';
import { StaffPickBadge } from './StaffPickBadge';

export function BookCard({ book }: { book: Book }) {
  return (
    <article className="card">
      <div className="card-top">
        <span className="genre">{book.genre}</span>
        {isStaffPick(book.id) && <StaffPickBadge />}
      </div>
      <h3 className="card-title">
        <Link href={`/books/${book.id}`}>{book.title}</Link>
      </h3>
      <p className="muted">
        {book.author} · {book.year}
      </p>
      <Rating value={book.rating} />
      <div className="card-actions">
        <AddToListButton book={book} />
      </div>
    </article>
  );
}
