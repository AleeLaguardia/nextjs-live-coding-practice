import Link from 'next/link';
import { BookCard } from '@/components/BookCard';
import { getFeaturedBooks } from '@/lib/catalog';

export default async function HomePage() {
  const featured = await getFeaturedBooks();

  return (
    <>
      <section className="hero">
        <h1>Welcome to Shelfie</h1>
        <p>Browse the team library, keep a reading list and suggest new books for us to buy.</p>
        <Link href="/books" className="button">
          Browse the catalog
        </Link>
      </section>

      <h2>Featured this month</h2>
      <div className="grid">
        {featured.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </>
  );
}
