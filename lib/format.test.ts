import { describe, expect, it } from 'vitest';
import { formatDate, formatDuration } from './format';

describe('formatDuration', () => {
  it('pads seconds', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(65)).toBe('1:05');
  });
});

describe('formatDate', () => {
  it('formats ISO dates in UTC', () => {
    expect(formatDate('2026-12-03T15:40:00.000Z')).toBe('3 Dec 2026');
  });
});
