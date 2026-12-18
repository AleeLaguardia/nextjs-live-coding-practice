'use client';

export default function CatalogError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="empty" role="alert">
      <h2>Something went wrong loading the catalog.</h2>
      <button type="button" className="button" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
