/**
 * Confetti after an "attending" RSVP, in the couple's theme colours.
 * canvas-confetti is loaded on demand (most guests never trigger it) and
 * skipped entirely for reduced-motion users.
 */
export async function celebrate(): Promise<void> {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { default: confetti } = await import('canvas-confetti');
  const css = getComputedStyle(document.documentElement);
  const token = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  void confetti({
    particleCount: 110,
    spread: 75,
    origin: { y: 0.7 },
    disableForReducedMotion: true,
    colors: [token('--wd-primary', '#D4AF37'), token('--wd-primary-light', '#E6D5B8'), token('--wd-seal', '#961111')],
  });
}
