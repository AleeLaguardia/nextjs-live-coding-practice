import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { ReadingListProvider } from '@/components/ReadingListProvider';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Shelfie', template: '%s · Shelfie' },
  description: 'Browse, track and suggest books for the team library.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ReadingListProvider>
          <Header />
          <main className="container main">{children}</main>
          <footer className="container footer muted">Shelfie · the team library</footer>
        </ReadingListProvider>
      </body>
    </html>
  );
}
