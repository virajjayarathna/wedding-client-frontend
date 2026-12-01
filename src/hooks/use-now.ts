import { useSyncExternalStore } from 'react';

/**
 * Current time, re-rendering every `intervalMs`. Null during server render
 * and hydration, so time-dependent UI (a countdown) renders a stable
 * placeholder on the server instead of a mismatched number.
 */
export function useNow(intervalMs = 1000): number | null {
  return useSyncExternalStore(
    (onTick) => {
      const id = window.setInterval(onTick, intervalMs);
      return () => window.clearInterval(id);
    },
    () => Math.floor(Date.now() / intervalMs) * intervalMs,
    () => null,
  );
}
