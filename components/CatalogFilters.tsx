import Form from 'next/form';
import Link from 'next/link';

interface Props {
  q: string;
  genre: string;
  genres: string[];
}

/**
 * A plain GET form: works without JavaScript, and next/form turns it into a
 * client-side navigation when JS is available. `page` isn't submitted, so
 * changing filters always goes back to page 1.
 */
export function CatalogFilters({ q, genre, genres }: Props) {
  return (
    <Form action="/books" className="filters" role="search">
      <label>
        Search
        <input type="search" name="q" defaultValue={q} placeholder="Title or author" />
      </label>
      <label>
        Genre
        <select name="genre" defaultValue={genre}>
          <option value="">All genres</option>
          {genres.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="button">
        Apply
      </button>
      {(q || genre) && <Link href="/books">Clear</Link>}
    </Form>
  );
}
