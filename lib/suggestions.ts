/**
 * Purchase suggestions submitted by the team.
 *
 * In-memory store: data resets whenever the dev server restarts. That's fine
 * for this exercise.
 */
export interface Suggestion {
  id: string;
  title: string;
  author: string;
  isbn?: string;
  reason: string;
  createdAt: string;
}

export type NewSuggestion = Omit<Suggestion, 'id' | 'createdAt'>;

const seed: Suggestion[] = [
  {
    id: 's1',
    title: 'Working Effectively with Legacy Code',
    author: 'Michael Feathers',
    isbn: '978-0131177055',
    reason: 'Half of our backlog is legacy migrations; this would help the whole team.',
    createdAt: '2026-11-28T10:12:00.000Z',
  },
  {
    id: 's2',
    title: 'The Design of Everyday Things',
    author: 'Don Norman',
    reason: 'Great shared vocabulary for product and engineering discussions.',
    createdAt: '2026-12-03T15:40:00.000Z',
  },
];

const globalStore = globalThis as typeof globalThis & { __shelfieSuggestions?: Suggestion[] };
const store = (globalStore.__shelfieSuggestions ??= [...seed]);

export async function listSuggestions(): Promise<Suggestion[]> {
  return [...store].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function addSuggestion(input: NewSuggestion): Promise<Suggestion> {
  const suggestion: Suggestion = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  store.push(suggestion);
  return suggestion;
}
