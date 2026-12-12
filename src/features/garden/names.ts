/**
 * Size of the couple's names over the painting. Shared by the opening (where
 * they fade up at the end of the sequence) and the invitation's hero (where
 * they stay): the two must match exactly, or the hand-off shows a jump.
 * Two long names would wrap to four lines of display script, so they step down.
 */
export function namesSizeClass(names: readonly [string, string]): string {
  return names[0].length + names[1].length > 26
    ? 'text-[clamp(2rem,8.5vw,3rem)] md:text-[clamp(2.25rem,3.6vw,3.25rem)]'
    : 'text-[clamp(2.5rem,11vw,4.75rem)] md:text-[clamp(3rem,5vw,4.5rem)]';
}

/** The painting's `sizes`, shared so the opening and the hero load one file. */
export const GARDEN_ART_SIZES = '(min-width: 768px) 60vw, 180vw';
