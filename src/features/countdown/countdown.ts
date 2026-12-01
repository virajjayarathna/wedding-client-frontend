export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export type CountdownState =
  | { phase: 'upcoming'; parts: CountdownParts }
  | { phase: 'today' }
  | { phase: 'past' };

const DAY_MS = 86_400_000;

/** Pure: what the countdown should show at `now` for an event at `targetIso`. */
export function countdownState(targetIso: string, now: number): CountdownState {
  const target = Date.parse(targetIso);
  if (Number.isNaN(target)) return { phase: 'past' };
  const diff = target - now;
  if (diff <= 0) return diff > -DAY_MS / 2 ? { phase: 'today' } : { phase: 'past' };
  return {
    phase: 'upcoming',
    parts: {
      days: Math.floor(diff / DAY_MS),
      hours: Math.floor((diff / 3_600_000) % 24),
      minutes: Math.floor((diff / 60_000) % 60),
      seconds: Math.floor((diff / 1000) % 60),
    },
  };
}
