'use client';

import { useActionState } from 'react';
import type { SuggestionInput } from '@/lib/validation';
import { type SuggestFormState, submitSuggestion } from './actions';

const initialState: SuggestFormState = {
  status: 'idle',
  values: { title: '', author: '', isbn: '', reason: '' },
};

interface FieldProps {
  name: keyof SuggestionInput;
  label: string;
  hint?: string;
  multiline?: boolean;
  state: SuggestFormState;
}

function Field({ name, label, hint, multiline, state }: FieldProps) {
  const error = state.errors?.[name];
  const errorId = `${name}-error`;
  const hintId = `${name}-hint`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;
  const common = {
    id: name,
    name,
    // After every action React resets the form to these defaults:
    // the submitted values after an error, empty after a success.
    defaultValue: state.values[name],
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
  };

  return (
    <div className="form-field">
      <label htmlFor={name}>{label}</label>
      {hint && (
        <span id={hintId} className="hint muted">
          {hint}
        </span>
      )}
      {multiline ? <textarea rows={4} {...common} /> : <input {...common} />}
      {error && (
        <span id={errorId} className="field-error">
          {error}
        </span>
      )}
    </div>
  );
}

export function SuggestForm() {
  const [state, formAction, pending] = useActionState(submitSuggestion, initialState);

  return (
    <form action={formAction} className="form" noValidate>
      {state.message && (
        <p
          role={state.status === 'error' ? 'alert' : 'status'}
          className={`form-message form-message-${state.status}`}
        >
          {state.message}
        </p>
      )}
      <Field name="title" label="Title" state={state} />
      <Field name="author" label="Author" state={state} />
      <Field name="isbn" label="ISBN-13 (optional)" hint="For example 978-0131177055" state={state} />
      <Field name="reason" label="Why should we buy it?" hint="20 to 500 characters" multiline state={state} />
      <button type="submit" className="button" disabled={pending}>
        {pending ? 'Submitting…' : 'Submit suggestion'}
      </button>
    </form>
  );
}
