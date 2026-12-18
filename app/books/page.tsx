import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Catalog' };

export default async function CatalogPage() {
  return (
    <>
      <h1>Catalog</h1>
      <p className="muted">Coming soon.</p>
    </>
  );
}
