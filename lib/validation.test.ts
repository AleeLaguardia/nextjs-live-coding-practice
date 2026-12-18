import { describe, expect, it } from 'vitest';
import { isValidIsbn13, readSuggestionInput, sameBook, validateSuggestion } from './validation';

const valid = {
  title: 'Working Effectively with Legacy Code',
  author: 'Michael Feathers',
  isbn: '',
  reason: 'We keep touching legacy code and need better habits.',
};

describe('isValidIsbn13', () => {
  it.each(['978-0131177055', '9780131177055', '978 0 13 117705 5'])('accepts %s', (isbn) => {
    expect(isValidIsbn13(isbn)).toBe(true);
  });

  it.each(['978-0131177056', '12345', '978013117705X', ''])('rejects %j', (isbn) => {
    expect(isValidIsbn13(isbn)).toBe(false);
  });
});

describe('validateSuggestion', () => {
  it('accepts valid input', () => {
    expect(validateSuggestion(valid)).toEqual({});
  });

  it('requires title, author and reason', () => {
    expect(validateSuggestion({ title: '', author: '', isbn: '', reason: '' })).toEqual({
      title: expect.any(String),
      author: expect.any(String),
      reason: expect.any(String),
    });
  });

  it('enforces lengths', () => {
    const errors = validateSuggestion({ ...valid, title: 'x'.repeat(121), author: 'y'.repeat(81), reason: 'too short' });
    expect(Object.keys(errors).sort()).toEqual(['author', 'reason', 'title']);
    expect(validateSuggestion({ ...valid, reason: 'z'.repeat(501) }).reason).toBeDefined();
  });

  it('only validates the ISBN when one is given', () => {
    expect(validateSuggestion({ ...valid, isbn: '123' }).isbn).toBeDefined();
  });
});

describe('readSuggestionInput', () => {
  it('trims values and tolerates missing fields', () => {
    const formData = new FormData();
    formData.set('title', '  Dune  ');
    expect(readSuggestionInput(formData)).toEqual({ title: 'Dune', author: '', isbn: '', reason: '' });
  });
});

describe('sameBook', () => {
  it('ignores case and extra whitespace', () => {
    expect(sameBook({ title: 'dune ', author: 'FRANK  herbert' }, { title: 'Dune', author: 'Frank Herbert' })).toBe(true);
  });
});
