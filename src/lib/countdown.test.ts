import { describe, expect, it } from 'vitest';
import { countdownState } from './countdown';

const target = '2026-11-14T04:30:00.000Z';
const at = (iso: string) => Date.parse(iso);

describe('countdownState', () => {
  it('breaks the remaining time into parts', () => {
    expect(countdownState(target, at('2026-11-12T03:29:30.000Z'))).toEqual({
      phase: 'upcoming',
      parts: { days: 2, hours: 1, minutes: 0, seconds: 30 },
    });
  });

  it('is "today" for the first half-day after the start', () => {
    expect(countdownState(target, at('2026-11-14T10:00:00.000Z'))).toEqual({ phase: 'today' });
  });

  it('is "past" afterwards, and for an invalid date', () => {
    expect(countdownState(target, at('2026-11-15T04:30:00.000Z'))).toEqual({ phase: 'past' });
    expect(countdownState('not a date', 0)).toEqual({ phase: 'past' });
  });
});
