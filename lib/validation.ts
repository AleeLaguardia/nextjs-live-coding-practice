export interface SuggestionInput {
  title: string;
  author: string;
  isbn: string;
  reason: string;
}

export type FieldErrors = Partial<Record<keyof SuggestionInput, string>>;

export const LIMITS = {
  title: 120,
  author: 80,
  reasonMin: 20,
  reasonMax: 500,
} as const;

export function normalizeIsbn(raw: string): string {
  return raw.replace(/[\s-]/g, '');
}

/** ISBN-13: 13 digits, weights alternate 1 and 3, and the sum must be divisible by 10. */
export function isValidIsbn13(raw: string): boolean {
  const digits = normalizeIsbn(raw);
  if (!/^\d{13}$/.test(digits)) return false;
  const sum = [...digits].reduce((acc, digit, index) => acc + Number(digit) * (index % 2 === 0 ? 1 : 3), 0);
  return sum % 10 === 0;
}

export function readSuggestionInput(formData: FormData): SuggestionInput {
  const text = (name: string) => {
    const value = formData.get(name);
    return typeof value === 'string' ? value.trim() : '';
  };
  return { title: text('title'), author: text('author'), isbn: text('isbn'), reason: text('reason') };
}

export function validateSuggestion(input: SuggestionInput): FieldErrors {
  const errors: FieldErrors = {};

  if (!input.title) errors.title = 'Title is required.';
  else if (input.title.length > LIMITS.title) errors.title = `Title must be at most ${LIMITS.title} characters.`;

  if (!input.author) errors.author = 'Author is required.';
  else if (input.author.length > LIMITS.author) errors.author = `Author must be at most ${LIMITS.author} characters.`;

  if (input.isbn && !isValidIsbn13(input.isbn)) errors.isbn = 'Enter a valid ISBN-13, for example 978-0131177055.';

  if (!input.reason) errors.reason = 'Tell us why we should buy it.';
  else if (input.reason.length < LIMITS.reasonMin) errors.reason = `Please write at least ${LIMITS.reasonMin} characters.`;
  else if (input.reason.length > LIMITS.reasonMax) errors.reason = `Please keep it under ${LIMITS.reasonMax} characters.`;

  return errors;
}

export function sameBook(a: { title: string; author: string }, b: { title: string; author: string }): boolean {
  const norm = (value: string) => value.trim().toLowerCase().replace(/\s+/g, ' ');
  return norm(a.title) === norm(b.title) && norm(a.author) === norm(b.author);
}
