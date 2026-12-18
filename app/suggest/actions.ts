'use server';

import { revalidatePath } from 'next/cache';
import { getAllBooks } from '@/lib/catalog';
import { addSuggestion, listSuggestions } from '@/lib/suggestions';
import {
  type FieldErrors,
  normalizeIsbn,
  readSuggestionInput,
  sameBook,
  type SuggestionInput,
  validateSuggestion,
} from '@/lib/validation';

export interface SuggestFormState {
  status: 'idle' | 'error' | 'success';
  message?: string;
  errors?: FieldErrors;
  /** Echoed back so the form keeps what the user typed after an error */
  values: SuggestionInput;
}

const EMPTY: SuggestionInput = { title: '', author: '', isbn: '', reason: '' };

export async function submitSuggestion(_previous: SuggestFormState, formData: FormData): Promise<SuggestFormState> {
  const values = readSuggestionInput(formData);

  const errors = validateSuggestion(values);
  if (Object.keys(errors).length > 0) {
    return { status: 'error', message: 'Please fix the highlighted fields.', errors, values };
  }

  const [books, suggestions] = await Promise.all([getAllBooks(), listSuggestions()]);
  if (books.some((book) => sameBook(book, values))) {
    return { status: 'error', errors: { title: 'This book is already in the catalog.' }, values };
  }
  if (suggestions.some((suggestion) => sameBook(suggestion, values))) {
    return { status: 'error', errors: { title: 'Someone has already suggested this book.' }, values };
  }

  await addSuggestion({
    title: values.title,
    author: values.author,
    isbn: values.isbn ? normalizeIsbn(values.isbn) : undefined,
    reason: values.reason,
  });

  // /suggest is statically rendered, so without this the list would be stale in production.
  revalidatePath('/suggest');

  return { status: 'success', message: `Thanks! “${values.title}” was added to the suggestions.`, values: EMPTY };
}
