import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SessionTimer } from './SessionTimer';

describe('SessionTimer (SHELF-103)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('stops counting while paused and resumes afterwards', () => {
    render(<SessionTimer />);
    const timer = screen.getByRole('timer');

    act(() => vi.advanceTimersByTime(3000));
    expect(timer).toHaveTextContent('0:03');

    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    act(() => vi.advanceTimersByTime(5000));
    expect(timer).toHaveTextContent('0:03');

    fireEvent.click(screen.getByRole('button', { name: 'Resume' }));
    act(() => vi.advanceTimersByTime(2000));
    expect(timer).toHaveTextContent('0:05');
  });
});
