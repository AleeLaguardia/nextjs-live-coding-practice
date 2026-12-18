import Link from 'next/link';

export default function BookNotFound() {
  return (
    <div className="empty">
      <h1>Book not found</h1>
      <p>We couldn&apos;t find that book. It may have been removed from the library.</p>
      <Link href="/books">Back to the catalog</Link>
    </div>
  );
}
