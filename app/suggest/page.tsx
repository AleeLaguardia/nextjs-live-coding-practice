import type { Metadata } from 'next';
import { formatDate } from '@/lib/format';
import { listSuggestions } from '@/lib/suggestions';
import { SuggestForm } from './SuggestForm';

export const metadata: Metadata = { title: 'Suggest a book' };

export default async function SuggestPage() {
  const suggestions = await listSuggestions();

  return (
    <>
      <h1>Suggest a book</h1>
      <p className="muted">Tell us what the library should buy next.</p>

      <SuggestForm />

      <h2>Recent suggestions</h2>
      <ul className="suggestions">
        {suggestions.map((suggestion) => (
          <li key={suggestion.id}>
            <strong>{suggestion.title}</strong> by {suggestion.author}
            <span className="muted"> · {formatDate(suggestion.createdAt)}</span>
            <p>{suggestion.reason}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
