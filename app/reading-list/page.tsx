import type { Metadata } from 'next';
import { ReadingListPanel } from '@/components/ReadingListPanel';

export const metadata: Metadata = { title: 'Reading list' };

export default function ReadingListPage() {
  return (
    <>
      <h1>Your reading list</h1>
      <p className="muted">Saved in this browser. Add a note so you remember why you picked each book.</p>
      <ReadingListPanel />
    </>
  );
}
