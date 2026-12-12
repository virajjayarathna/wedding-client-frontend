/**
 * Welcome templates — the opening screen a guest taps through before the
 * invitation itself. Template 1 opens onto the shared invitation body (hero,
 * sections, RSVP sheet); templates 2 to 9 bring a body of their own. Colours
 * stay with `themePreset` (lib/theme.ts): a template is layout and motion,
 * never a palette.
 *
 *  - envelope: template 1, the sealed envelope with a wax seal (default).
 *  - garden:   template 2, "A Garden in Bloom" — an illustrated garden arch
 *              that reframes to reveal the couple, then their names. Its body
 *              (features/garden) starts on that same frame, so the opening
 *              hands over without a cut: the painting stays (pinned left from
 *              768px), and the card, photos and portrait are arch windows.
 *              The RSVP stays in the shared sheet and action bar.
 *  - heirloom: template 3, "Golden Heirloom" — a blush envelope under a
 *              scalloped gold seal. Like 2 it also brings its own
 *              invitation body (features/heirloom): linen paper, a scratch-off
 *              date heart, a story book, arched gallery and an inline RSVP.
 *              Colours still come from the theme.
 *  - pavilion: template 4, "Gilded Pavilion" — a gatefold card held by a
 *              lotus medallion. Also brings its own body (features/pavilion):
 *              a Kandyan arch with oil lamps, a folded date card, story
 *              chapters, an order-of-the-day card, a venue postcard and an
 *              inline RSVP. Colours still come from the theme.
 *  - crimson:  template 5, "Crimson Seal" — a linen envelope under a red wax
 *              seal that cracks open. Also brings its own body
 *              (features/crimson): an animated terrace hero with a rolling
 *              countdown, a scratch-off date heart, a flip-page story book,
 *              a scroll-drawn timeline, a swaying dress-code rack, an arched
 *              gallery, an animated venue map and an inline RSVP — with rose
 *              petals and a reading thread over all of it. Built for phones.
 *              Colours still come from the theme (wax = the preset's seal).
 *  - lantern:  template 6, "Lantern Dusk" — the guest lights a lantern and
 *              the light spreads across a painting of the couple, which is
 *              already the invitation's hero. Also brings its own body
 *              (features/lantern): a letter, a nightfall band with the
 *              countdown hung in lanterns and the day's events, stacking
 *              story cards, an edge-to-edge photo reel, an inline RSVP and a
 *              thumb dock. Built for phones. Page colours come from the theme;
 *              only the painting and what belongs to it are fixed.
 *  - snowglobe: template 7, "Winter Snow Globe" — a globe holding a tiny
 *              chapel; the guest shakes it and falls through the glass into
 *              that valley. Also brings its own body (features/snowglobe): a
 *              letter, bauble countdown, the day on a strand of lights, a
 *              knitted dress-code scarf, the story as footprints in snow, a
 *              photo wall, an inline RSVP and an app-style tab bar. Built for
 *              phones. Always night; the theme tints the metal and the lights.
 *  - enchanted: template 8, "Enchanted Door" — the couple walk a lantern-lit
 *              path to an arched door in a flowering tree at sunset; a tap
 *              and the door opens, its light flooding into the invitation.
 *              Also brings its own body (features/enchanted): ivory paper in
 *              a fixed frame of burgundy dahlias with red butterflies, the
 *              story on a gold thread, a countdown, a save-the-date drawer,
 *              a photo reel, a painted venue map, an inline RSVP and a pill
 *              tab bar. Built for phones. Its own palette (burgundy, gold).
 *  - silk:     template 9, "Sage & Silk" — a sage envelope on white silk
 *              under a gold wax seal; the seal cracks, the flap swings back,
 *              two arched cards rise out and the silk turns into the page.
 *              Also brings its own body (features/silk): the open envelope
 *              as hero, arched shortcut tiles, a torn-paper countdown band,
 *              the story on a drawn line, arched detail cards, an arched
 *              photo grid, a drawn venue map, an inline RSVP on an arched
 *              card, a save-the-date keepsake and a tab bar with a raised
 *              RSVP button. Built for phones. Its own palette (sage, gold).
 */
export const WELCOME_TEMPLATES = ['envelope', 'garden', 'heirloom', 'pavilion', 'crimson', 'lantern', 'snowglobe', 'enchanted', 'silk'] as const;
export type WelcomeTemplate = (typeof WELCOME_TEMPLATES)[number];

export const DEFAULT_WELCOME_TEMPLATE: WelcomeTemplate = 'envelope';

export function isWelcomeTemplate(value: unknown): value is WelcomeTemplate {
  return typeof value === 'string' && (WELCOME_TEMPLATES as readonly string[]).includes(value);
}

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,119}$/i;

/**
 * Parses the WELCOME_TEMPLATES env var: comma-separated `weddingSlug=template`
 * pairs, e.g. `amaya-kavin=garden, ruwanthi-kasun=envelope`. Slugs are
 * matched case-insensitively. Malformed pairs and unknown template names are
 * skipped rather than failing the whole map — a typo must never take every
 * invitation down.
 */
export function parseTemplateAssignments(raw: string | null | undefined): ReadonlyMap<string, WelcomeTemplate> {
  const assignments = new Map<string, WelcomeTemplate>();
  for (const pair of (raw ?? '').split(',')) {
    const [slug, template, ...rest] = pair.split('=').map((part) => part.trim());
    if (rest.length > 0 || !slug || !SLUG_RE.test(slug)) continue;
    const name = template?.toLowerCase();
    if (isWelcomeTemplate(name)) assignments.set(slug.toLowerCase(), name);
  }
  return assignments;
}

interface ResolveWelcomeTemplateInput {
  /** Explicit per-wedding choice from the API, once the backend stores one. */
  fromWedding?: WelcomeTemplate | null;
  /** `weddingSlug` — present on real guest links and admin previews alike. */
  weddingSlug?: string | null;
  /** Parsed WELCOME_TEMPLATES env map. */
  assignments?: ReadonlyMap<string, WelcomeTemplate>;
  /** `?template=` switch — only honoured where the caller allows it (dev / admin preview). */
  override?: unknown;
}

/**
 * Which opening a wedding gets. First match wins:
 * preview switch → the wedding's own stored choice → env map by slug → envelope.
 */
export function resolveWelcomeTemplate({
  fromWedding,
  weddingSlug,
  assignments,
  override,
}: ResolveWelcomeTemplateInput): WelcomeTemplate {
  if (isWelcomeTemplate(override)) return override;
  if (fromWedding) return fromWedding;
  const assigned = weddingSlug ? assignments?.get(weddingSlug.toLowerCase()) : undefined;
  return assigned ?? DEFAULT_WELCOME_TEMPLATE;
}
