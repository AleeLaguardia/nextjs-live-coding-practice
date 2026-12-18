import type { Metadata } from 'next';
import { formatDate } from '@/lib/format';
import { listSuggestions } from '@/lib/suggestions';

export const metadata: Metadata = { title: 'Suggest a book' };

export default async function SuggestPage() {
  const suggestions = await listSuggestions();

  return (
    <>
      <h1>Suggest a book</h1>
      <p className="muted">Tell us what the library should buy next.</p>

      <form className="form">
        <label>
          Title
          <input name="title" />
        </label>
        <label>
          Author
          <input name="author" />
        </label>
        <label>
          ISBN-13 (optional)
          <input name="isbn" />
        </label>
        <label>
          Why should we buy it?
          <textarea name="reason" rows={4} />
        </label>
        <button type="submit" className="button">
          Submit suggestion
        </button>
      </form>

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
