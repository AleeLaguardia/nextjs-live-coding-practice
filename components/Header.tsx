import Link from 'next/link';
import { ReadingListCount } from './ReadingListCount';
import { SessionTimer } from './SessionTimer';

export function Header() {
  return (
    <header className="header">
      <div className="container header-inner">
        <Link href="/" className="logo">
          📚 Shelfie
        </Link>
        <nav className="nav" aria-label="Main">
          <Link href="/books" className="nav-link">
            Catalog
          </Link>
          <Link href="/suggest" className="nav-link">
            Suggest a book
          </Link>
          <ReadingListCount />
        </nav>
        <SessionTimer />
      </div>
    </header>
  );
}
