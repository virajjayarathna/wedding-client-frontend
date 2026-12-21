# Design system — guest invite site

Made with ui-ux-pro-max (`design` → design-system workflow). Direction: **luxury editorial stationery**. The site should feel like a printed invitation: lots of space, serif display type, hairline gold rules, one script accent, soft paper surfaces. Mobile first: guests open it from WhatsApp on their phone.

## Token layers

| Layer | Where | Names | Who sets it |
|---|---|---|---|
| 1. Primitive | `lib/theme.ts` → server `<style>` | `--wd-*` | Each couple (preset plus admin overrides) |
| 2. Semantic | `app/globals.css` `:root` | shadcn: `--background`, `--primary`, `--muted-foreground`… | Fixed mapping |
| 3. Component | `app/globals.css` | `--radius`, `--section-y`, `--shadow-*`, `--ease-*` | Fixed |

Rules:
- Components use **semantic Tailwind utilities only**, for example `bg-background`, `text-primary-ink`, `border-border` or `bg-primary`. They never use raw hex or `--wd-*`.
- Any **text** colour comes from a contrast-guarded token. `lib/theme.ts#ensureContrast` adjusts the couple's hue until it reaches AA. `theme.test.ts` checks this for every preset and for low-contrast palettes an admin might pick.

| Token | Use | Guarantee |
|---|---|---|
| `foreground` | body copy | ≥ 7:1 on background |
| `muted-foreground` | secondary copy | ≥ 4.5:1 on background **and** card |
| `primary-ink` | eyebrows, links, accent text | ≥ 4.5:1 on background and card |
| `primary` / `primary-foreground` | solid buttons | ≥ 4.5:1 for the pair |
| `ornament` | rules, borders, icons, flourishes | decorative only, never text |
| `surface` / `card` | section tint / panels | — |
| `seal` | envelope wax seal | decorative |

## Typography

| Role | Token / class | Notes |
|---|---|---|
| Display names | `.display-script`, `font-script` | Great Vibes. Large sizes only (≥ 2.5rem), never body text |
| Headings | `font-heading` | The couple's heading font (Playfair, Cormorant, Lora, Cinzel, Montserrat) |
| Body | `font-sans` | The couple's body font. 16px minimum, line-height 1.65 |
| Eyebrow | `.eyebrow` | Templates 3 to 5 and 8 only (templates 2, 6 and 7 have none) (0.72rem, 600 weight, 0.32em tracking, uppercase, `primary-ink`). Template 1 and its shared body use no eyebrows and no tracked capitals: labels are the body face, a step smaller, sentence case |

- Fonts are self-hosted with `next/font` (`app/fonts.ts`). There are no requests to Google at runtime.
- Font sizes use `clamp()`. Headings use `text-wrap: balance`.

## Layout and rhythm

- Section padding is `--section-y`, which is `clamp(4.5rem, 10vw, 8rem)`.
- Max widths: content `72rem`, prose `38rem`.
- Templates 3 to 5 open a section with eyebrow, heading, hairline ornament, then content. Template 1 opens with a hairline, then a large left-aligned heading (`SectionHeading`), then content.
- Targets: 375 / 768 / 1024 / 1440. On mobile, content sits in one centred column.

## Components

- `components/ui/*` are shadcn primitives restyled to the tokens.
- Buttons are pill-shaped and at least 44px tall. Variants: `default` (solid), `outline` (ornament border), `ghost`, `link` (`primary-ink`, underlined with an ornament colour).
- Inputs are 48px tall with 16px text, so iOS doesn't zoom in on focus. The focus ring is the theme's `ring`.
- The RSVP form opens in a `Drawer` (vaul): a bottom sheet on mobile, centred on desktop.

## Motion

- Easing: `--ease-out` (expo-out). Durations: 150, 250 and 600ms.
- No more than 1–2 animated elements per view. Reveal-on-scroll uses fade plus an 8–16px rise, played once.
- The envelope and the gallery book are the only signature animations. Scroll reveals (`components/layout/reveal.tsx`) never hide content in the server HTML: they act only after hydration, only below the fold, and not at all under reduced motion. Variants: `rise` (default), `left`, `right`, `zoom`, `unfold`, `clip`, `stagger`, `heading` (styles in globals.css).
- The gallery book looks like an antique tooled-leather album: rounded boards with gilt corner pieces, gems in the couple's primary, a photo medallion and a parchment name plate; pages are aged parchment with an embossed floral border. The last sheet of paper before the back board is a flyleaf (monogram between gilt sprays, "with love", the year), never an empty page: on phones it is the back of the closing page, seen across the whole last turn; on the spread it fills the odd page opposite the closing one. Ornaments are SVG masks over theme colours (`--bk-gilt-*`, `--bk-flor-*` in `book.module.css`). Photo pages are about 3:4 portrait, so gallery uploads should be portrait 3:4 (≥ 1200 × 1600); cover and hero uploads are cropped to 4:5 (1600 × 2000).
- The gallery book (`features/gallery/book`) turns like paper: pages fold from the corner and follow the finger (`fold.ts` is the geometry, `use-page-turn.ts` the gestures, `leaf.tsx` the drawing); only the covers swing as boards. Corners curl under a mouse, and once by themselves the first time the book is opened. The book fades and settles from 1.2 scale **each** time it scrolls into view — the one exception to "played once", asked for by the owner. Modelled on DearFlip's behaviour; no DearFlip code (its free build is non-commercial, no-derivatives).
- Never let reduced motion change rendered markup or a framer `initial`: the server can't know the preference, and a hydration mismatch (React #418) makes React discard the server DOM — early taps are lost. Branch on it only in `animate` / `transition` or CSS.
- `prefers-reduced-motion` turns off transitions and keyframes globally. Components also check `useReducedMotion()` and skip parallax and particles.

## Accessibility checklist

- AA contrast for every preset and any admin-chosen colours (tested).
- Visible focus on every interactive element (`:focus-visible` with `primary-ink`).
- Touch targets of at least 44px with at least 8px between them. Pinch-zoom is never disabled.
- Icons are lucide SVGs, never emoji. Icon-only buttons have an `aria-label`.
- Images have meaningful `alt` text; decorative ones use `alt=""`.

## Template 2 — "A Garden in Bloom" (`features/garden`)

Redesigned with Hallmark (`/hallmark redesign`, full depth, genre editorial, brand mode: palette and faces stay per couple). The opening (tap, petal, reframe from the roses to the arch, names) is unchanged; everything around it was rebuilt.

- **Idea**: one picture, no cut. The body's first screen is the exact frame the opening ends on: the same file and `sizes` (`names.ts`), the same cover crop, the names at the same size and place. The opening's fade out is a hand-over. Keep `<GardenInvitation>` rendering under the welcome (SSR) or the fade has nothing to land on.
- **Layout**: phones get the painting as the first screen, then the invitation on paper in one 34rem column. From 768px the painting stays pinned on the left at the opening's own 54% split and the invitation scrolls on the right, flush left at the welcome panel's padding.
- **Signature**: the floral arch. The card, the story portrait, every photo and the closing crop are arch-topped windows (`.window`, `.card`). The card draws a second arch inside its edge.
- **Welcome sheet**: before the tap, a sheet of the couple's card colour rises from the foot of the painting with the guest's name as its heading, one sentence and "Open invitation". No eyebrow, no ornament. The old line "in the garden" is gone: the venue is whatever the couple booked.
- **Type**: script for the names only, the couple's heading face for titles (`clamp(2.25rem, 9vw, 3.25rem)`), body face for the rest. No eyebrows, no tracked capitals.
- **Tokens**: page colours are semantic tokens. Only the painting's own light (petals, the dusk shade at its foot, the names' shadow) is fixed, as `--gd-*` `oklch()` values.
- **Motion**: the opening's keyframes, and one shared `Reveal` on the story portrait. No parallax, nothing loops: the page is still once the garden has opened.
- **Sections**: painting + names → arch card → countdown → story with portrait → photo row (swipe or step, "n of N") → order of the day on one hairline path → venue + calendar → reply (opens the shared sheet) → contacts → letter close. The shared action bar (venue, card PDF, music, RSVP) stays.

## Template 4 — "Gilded Pavilion" (`features/pavilion`)

Made with ui-ux-pro-max (`design` → `ui-ux-pro-max --design-system`, query "wedding invitation luxury ivory gold elegant", dials variance 3 / motion 6 / density 2). Reference material: the design1 screenshots (`../designs/design1`), reinterpreted rather than copied — template 3 already follows them closely.

- **Style**: tactile stationery (skeuomorphism-lite): heavy-card sheets with an inset foil hairline, a lotus damask tinted from `ornament` via `mask-image`, soft paper shadows. Storytelling page flow, spacious rhythm.
- **Type**: Cormorant (display, mixed case — template 3 uses Cinzel caps), Great Vibes for the one accent word per heading, the couple's body font for caps labels.
- **Tokens**: component layer `--pv-*` on `.root`, mapped only from semantic tokens, so every theme preset applies. Text uses `foreground` / `muted-foreground` / `primary-ink`; foil gradients are ornament only. The module sits in `@layer components` so Tailwind utilities on the same element win.
- **Signature motion** (all CSS, all skipped under reduced motion): gatefold doors swing open from a lotus medallion (opening), the date card unfolds on its top edge, oil-lamp flames flicker. Everything else is the shared `Reveal`.
- **Sections**: arch hero with oil lamps + ruled countdown → greeting → fold-out date card → story chapters (scroll-snap) → order of the day + calendar → dress code chips → photo mosaic → venue postcard → inline RSVP card → medallion sign-off.

## Template 5 — "Crimson Seal" (`features/crimson`)

Made with ui-ux-pro-max (`design` → `ui-ux-pro-max --design-system`, query "wedding invitation luxury elegant romantic", dials motion 8 / density 3). Reference material: the design2 screenshots (`../designs/design2`) — a crimson wax seal, golden-hour terrace hero, linen paper. **Phones only in mind**: 375–430px first, everything is thumb-driven (tap, swipe, scratch, double-tap), touch targets ≥ 44px, safe-area padding, no hover-only affordances.

- **Style**: luxury editorial stationery, as templates 3 and 4, but the accent word of every title is the theme's wax colour (`--seal`) instead of gold. The wax follows the colour preset.
- **Tokens**: component layer `--cr-*` on `.root`, mapped from semantic tokens (`--seal*`, `--ornament`, `--card`…). Illustration colours (foliage, roof, sea) are `oklch()` custom properties in the module — no hex anywhere.
- **Motion vocabulary** (transform / opacity only; every loop is on a decorative element, never on a button):
  - *Opening*: seal drops in, halo + three ripple rings + sheen invite the tap; the tap cracks the wax into two halves, wax crumbs scatter, a pulse of gold light spills out as the flap lifts, the envelope dissolves; the phone buzzes (`navigator.vibrate`).
  - *Hero*: crest draws itself, names rise letter by letter once the seal is broken, `&` springs in, the terrace (palms sway, bulbs twinkle, candles flicker, sea shimmers, birds cross) fades in and drifts with scroll, countdown tiles rise in and digits roll over.
  - *Scratch heart*: ghost finger hint → gold sparkles trail the fingertip → on reveal the heart pops, hearts burst out, the date settles line by line.
  - *Story book*: bobs on the page; tap swings the cover open on its spine; every page turn is a real 3D flip (arrows, dots, swipe).
  - *Timeline*: a gold thread draws down the spine with scroll; stops slide in from their own side; icons spring onto the spine and ping.
  - *Dress code*: garments sway on their hangers; swatches pop in staggered and ping when tapped.
  - *Gallery*: scroll-snap arches, the snapped photo scales up and slowly pushes in, counter rolls over, double-tap throws hearts.
  - *Venue*: map pin drops and bounces, pulse rings, dotted route marches. Buttons sweep a highlight on hover / press.
  - *Whole page*: rose petals drift down, a gold reading thread fills along the top, headings reveal letter by letter, dividers unfurl, the footer wax seal is stamped onto the page.
- **Reduced motion**: all loops and entrances switched off (CSS media query + `useReducedMotion`); the invitation renders its final state and the welcome skips straight through.
- **Sections**: crest + names + terrace + countdown → greeting → scratch-off date heart → story book → celebration timeline + calendar → dress code → photo gallery → venue map card → inline RSVP → wax-stamp sign-off.

## Template 6 — "Lantern Dusk" (`features/lantern`)

Made with ui-ux-pro-max (`design`). Source material: one painting supplied by the owner (couple under a lantern-lit floral arch at sunset), kept as `public/templates/lantern/scene.webp` plus four small crops (`detail-*.webp`). **Phones only in mind**: one 30rem column at every width, thumb-height controls, safe-area padding, `svh` units with `vh` fallbacks.

- **Idea**: one evening, read top to bottom. The painting is dark until the guest lights a lantern; the page then goes from golden hour, through a nightfall band, to the same painting after dark.
- **One picture, no cut**: the opening screen holds no artwork. It is a dark veil over the invitation's own hero, so the light spreading *is* the transition. The bride's gown then dissolves into the page background, where the names sit. Keep `<LanternInvitation>` rendering under the welcome (never lazy without SSR) or the opening has nothing to reveal.
- **Type**: Playfair Display italic for names and titles, the couple's body font for everything else. No script, no tracked capitals, no eyebrows, flush left.
- **Tokens**: page colours are semantic tokens, so every preset works. Only things belonging to the painting (dusk sky, brass, candlelight) are fixed, as `--ln-*` `oklch()` properties on `.tokens`. Text on dusk uses `--scrim-ink`.
- **Section openers**: an oval detail cut from the painting beside a large title, alternating sides.
- **Motion**: flame catches and the light spreads (a veil with a soft hole, scaled; 2.2s); lanterns sway; timeline lanterns light as they scroll in; fireflies. Transform / opacity only, nothing loops on a control, all off under reduced motion.
- **Sections**: hero → letter to the guest → nightfall (countdown in four hanging lanterns, then the day's events on one cord, calendar buttons) → venue → dress code as hanging ribbons → story as stacking sticky cards → edge-to-edge photo reel → inline RSVP → the painting at night. A thumb dock (venue, RSVP, music) steps aside over the hero and the form.

## Template 7 — "Winter Snow Globe" (`features/snowglobe`)

Made with ui-ux-pro-max (`design`). Reference material: the design3 screenshots (`../designs/design3`), a Christmas-party invite behind a snow globe. Kept: the globe opening, the night, the hanging baubles, the thumb tab bar, the snow people over the RSVP. Reworked for weddings: no Christmas, a chapel and a couple instead of a village and a tree, the couple's initials on the stand. **Phones only in mind**: one 30rem column at every width, safe-area padding, `svh` units with `vh` fallbacks.

- **Idea**: go inside the globe, then come back out. The globe on the opening screen holds the same painting as the hero; shaking it falls through the glass into it. The invitation closes on the globe again, and it can be shaken again.
- **Art**: `public/templates/snowglobe/` — `scene.webp` (the valley), `globe.webp` (its chapel, square) and `pine.webp` (transparent). All painted for this template, not stock. The globe's stand, the baubles, the scarf and the snow people are SVG / CSS, so they can take the theme.
- **Colour**: always night, so `.tokens` re-points the semantic tokens (`--background`, `--card`, `--foreground`…) at a fixed winter palette; shared components such as the RSVP form follow without changes. The couple's theme is `--sg-accent`: their primary colour with its lightness pinned at 0.86, so it clears AA on the night whatever they picked. It colours the ampersand, the dates, the stand, one bauble and the lights.
- **Type**: the script face (Great Vibes) for names and section titles, always large; Playfair numerals; the couple's heading and body fonts elsewhere. No eyebrows, no tracked capitals.
- **Signature**: snow settles on top edges (`SnowCap`) — cards, photos. Use it on anything new that has a top edge.
- **Motion**: shake, dive, whiteout (2.5s); pines swing off the lens; one canvas of falling snow that drifts with scroll and whirls on a shake (`gust()`); baubles swing when poked; timeline bulbs light and footprints appear as they scroll in. Transform / opacity only, all off under reduced motion.
- **Sections**: hero → date and reply → letter → bauble countdown → the day on a strand of lights → venue → dress code as a knitted scarf → the story as two trails of footprints that meet (daylight, the one light band) → photo wall with a full-screen swipe viewer → inline RSVP → the globe. A tab bar marks the section on screen and hides while the guest types.

## Template 8 — "Enchanted Door" (`features/enchanted`)

Made with ui-ux-pro-max (`design`). Reference material: the design4 screenshots (`../designs/design4`) — a couple walking to an arched door in a flowering tree at sunset, then an ivory invitation framed by burgundy dahlias with red butterflies. **Phones only in mind**: one 30rem column at every width, safe-area padding, `svh` units with `vh` fallbacks, a pill tab bar under the thumb.

- **Idea**: walk through the door. The opening is the painting; the tap walks the camera up the path while the door swings open (a cross-fade to the open-door frame), and its light floods the screen. The light is ivory, the colour of the hero waiting underneath, so the hand-over has no cut. Keep `<EnchantedInvitation>` rendering under the welcome (SSR) or the light has nothing to land on.
- **Art**: `public/templates/enchanted/` — `door-closed.webp` / `door-open.webp` (cut from the design4 screenshots, cleaned of their UI and upscaled; swap in full-resolution paintings at the same framing when the owner has them), `frame-top.webp` / `frame-bottom.webp` (the floral frame, painted for this template as SVG and rendered to transparent WebP). Butterflies, dividers, medallions, the venue map are SVG / CSS.
- **Colour**: the template's own (colour is no longer set per wedding): ivory paper, wine ink, antique gold. `.tokens` re-points the semantic tokens, so the shared RSVP form follows. Text is ink / muted / wine / `--en-gold-ink` on ivory, all ≥ 4.5:1; gold fills are decoration.
- **Type**: Playfair Display italic for names and titles, Cormorant Garamond for prose, Montserrat tracked capitals for eyebrows and labels, Great Vibes for the ampersand only.
- **Frame**: the two floral paintings are `position: fixed` behind the page, fade into each other, breathe slowly and drift apart with scroll. Cards are frosted glass over them (`backdrop-filter`), with gold corner brackets. Section titles land below the top flowers (`scroll-margin-top`).
- **Motion vocabulary** (transform / opacity / clip-path; loops only on decoration; all off under reduced motion, where the opening skips straight through):
  - *Opening*: Ken Burns drift, door glow, fireflies, falling petals, butterflies; on tap the words fall away, walk-in zoom, the door opens, the light blooms and floods (3.2s); haptic tick; "Skip" ends it early.
  - *Hero*: double gold rule settles, eyebrow rises, dividers unfurl, names come out of a blur one after the other, the ampersand springs in; then the copy drifts up and fades as the guest scrolls.
  - *Every section title*: a sparkle row, the eyebrow, the title rising word by word out of a blur, the divider unfurling and its gem spinning in (`useSeen` → `[data-seen]`, same contract as `Reveal`).
  - *Cards*: rise and settle; corner brackets close in; medallions pop with a spring; facts slide in one by one.
  - *Story*: a gold thread draws down the timeline with scroll; stop cards swing in from the right; "And so, forever begins." writes itself in.
  - *Countdown*: tiles flip up in sequence, each number drops in afresh when it changes.
  - *Save the date*: a drawer that opens onto the calendar buttons.
  - *Dress code*: swatches pop in one after another.
  - *Photos*: two columns wipe up into place and drift at different speeds; a full-screen viewer to swipe or step through.
  - *Venue*: the gold pin drops and rings; "Get directions" catches the light; the painted map draws a dotted route and drops its pin (no map provider loaded: the guest's link never leaks to one).
  - *Whole page*: red butterflies wander over it (one rAF loop writing transforms, swept by scrolling, resting now and then); "Set the butterflies free" in the footer bursts a flock from the button; a gold reading line fills along the top; the tab bar's gold disc glides to the section on screen.
- **Sections**: hero → letter to the guest → story (couple card + year medallions read from a paragraph's leading year, roman numerals otherwise) → countdown → join us (occasion card, order of the day, save the date) → dress code → photo reel → venue + map → inline RSVP → sign-off. Sections without data drop out, and so do their tabs.

## Template 9 — "Sage & Silk" (`features/silk`)

Made with ui-ux-pro-max (`design`). Reference material: the design5 screenshots (`../designs/design5`) — a sage envelope with a gold wax seal on white silk, arched cards, a torn-paper countdown band and a tab bar with a raised RSVP button. **Phones only in mind**: one 30rem column at every width, safe-area padding, `svh` units with `vh` fallbacks.

- **Idea**: break the seal. The envelope lies on silk and leans towards the finger; a tap cracks the seal in two, the flap swings back in 3D, the two arched cards (date, monogram) rise out, the envelope lifts away and the silk washes into the page. The hero is the same envelope, already open, so the hand-over has no cut. Keep `<SilkInvitation>` rendering under the welcome (SSR).
- **Art**: none bitmap. Silk is layered gradients that drift; the envelope is five clip-path paper pieces in a container (`cqw` sizing); seal, baby's breath, rings and the venue map are SVG; petals are CSS.
- **Colour**: the template's own: white silk, ivory paper, sage paper and ink, antique gold. `.tokens` re-points the semantic tokens, so the shared RSVP form follows. Text is ink / muted / sage ink on silk or ivory (≥ 4.5:1), ivory on deep sage (≥ 4.5:1); gold ink only for script ≥ 1rem. Mix colours with transparency in `srgb`, not `oklch` (Chrome drops the hue and tints ivory pink).
- **Type**: Cormorant Garamond for names (tall tracked capitals), titles, labels and prose; Great Vibes for the monogram, the guest's name, "and" and the script half of every title ("THE *Details*").
- **Motion vocabulary** (transform / opacity / clip-path; loops only on decoration; all off under reduced motion, where the opening skips straight through):
  - *Opening*: envelope tips in, seal stamps down, finger tilt (CSS variables, no re-render); on tap a haptic tick, seal cracks, flap opens, cards rise, envelope lifts, silk washes in (3.4s); "Skip" ends it early.
  - *Hero*: envelope settles, cards slide out, sprig and seal pop in, names rise letter by letter (whole for joined scripts and very long words), "and" wipes in; scroll lifts the cards further out of the envelope while the picture drifts and softens.
  - *Titles*: eyebrow tracking opens, capitals rise, the script half wipes in.
  - *Tiles / detail cards*: tip up out of the page in sequence, icon rings draw themselves, press-in on tap.
  - *Countdown*: torn sage strip swings in, numbers rise, each digit rolls when it changes.
  - *Story*: arch photo unveils upwards and zooms with scroll; a sage line draws down the moments; years slide in from the left, text from the right. A leading year goes in the margin and a short phrase after it ("2019 — We Met: …") becomes the title.
  - *Gallery*: tall arched and short tiles in groups of three, unveiling upwards with a settle; full-screen swipe viewer.
  - *Venue*: pin drops; drawn map's dotted route draws to the pin (no map provider loaded).
  - *Keepsake*: the sage save-the-date card turns into view, date groups rise, monogram writes in, a sheen crosses once.
  - *Chrome*: monogram bar frosts on scroll; tab bar slides up, a dot marks the section, the RSVP disc lifts on the form. The bar stays away while focus is in the RSVP form (`:focus-within`) — it must never slide back under a finger tapping Send.
- **Sections**: hero → explore tiles → countdown band → story → details (ceremony + order of the day, dress code, save our date) → gallery → location + map → inline RSVP on an arched card → keepsake → footer. Sections without data drop out, and so do their tiles and tabs.

## Template 1 — "Envelope" (`features/envelope` + the shared body)

Redesigned with ui-ux-pro-max (`design`), December 2026. Palette, faces and wax stay per couple. The body (hero, card, countdown, story, album, venue, order of events, RSVP, contacts, footer) is used by this template only.

- **Opening**: a lace envelope on a marble table among blush roses, candlelight out of focus, petals coming down. Two embroidered lace gates lie over a small booklet, held shut by a paper pocket with the couple's monogram in a wax seal on its point. Above it the names in script and the guest's name as the `h1`. It opens the way a book does (5.1s, "Skip" ends it early): the pocket folds down with the seal on it, the gates turn out and bend like pages, the cover and two leaves turn one after another to "You are invited to celebrate", the names and the date, and that page comes up to fill the screen. Before the tap the pocket lifts three times, the seal glints, and the envelope leans towards the pointer.
  - *Timing* is all in `choreography.ts` (one clock, named cues). `use-play.ts` samples it into native Web Animations on transform / opacity / filter, so it runs off the main thread; don't drive the strips from React state, motion values or CSS variables (measured: 30 fps and 100ms stalls at 4x CPU throttle, against 60 fps).
  - *Bending paper* (`sheet.tsx`): a sheet is 8 nested strips, each hinged on the last. It is one plain layer for the first paint and is cut up 1.5s later. One animation per element and property: the idle lift and the fold are on separate elements for that reason.
  - *Art* (`public/templates/envelope`, about 220 kB): rendered by `scripts/envelope-art.py`, no stock images. Marble and wax are neutral greys laid over a theme colour with `hard-light`, so they follow every palette, Midnight included. The wax takes the couple's `ornament` colour (gold on Classic Gold), not `seal`. Lace and roses keep their own colours. The admin's poster and picker card reuse scaled-down copies (`envelope-art.tsx` there).
  - *Ornament*: the pocket's liner and the patterned booklet pages carry gold botanical garlands (vines, leaves, five-petal flowers, buds, tendrils inside double rules), after foil-printed stationery. No dot patterns. `scripts/envelope-florals.mjs` writes them as SVG masks (`florals-liner.svg`, `florals-page.svg`), each at the true aspect of its paper; CSS paints them with `--env-gold`, a gradient from `ornament`, so they follow every palette.
  - *The invitation* (the booklet's last page, the one that fills the screen): a warm card toned towards a pierced lace edge (`lace-letter.svg`, in a deeper paper tone), a gilt double rule with filigree arms (`florals-letter.svg`), and blush roses, leaves and pearl strings in the top-right and bottom-left corners (`letter-roses.webp` / `letter-roses-foot.webp`, rendered in focus by `envelope-art.py letter-roses`; the foot spray is the same layout turned round but lit from the same side). Names in script, a gold garland (`florals-divider.svg`) between names and date. Made after a lace-edged stationery card with flowering corners, December 2026.
  - Text on the marble is always `foreground`: the muted inks are guarded against the page, which is lighter.
- **Opened page** (`features/envelope/scene.tsx`, `OpenedScene`): after the envelope the page stays on the same table. Below the hero, the sections form one long sheet of stationery laid on the marble (fixed `Table` behind it), ruled in gold, slightly over the foot of the hero, with roses tucked at its top corners, its foot and the seams above Venue and RSVP. Gold garlands (`florals-divider.svg`) sit on every seam between sections. Candle glints (fewer, at 22%) and the same falling petals (`Air`) drift over everything at z-30, under the action bar. Text never sits on marble: each section keeps its own paper, so the contrast-guarded inks hold. The table and air mount only once opened; reduced motion hides the petals and stills the rest.
- **Hero**: the names, details and RSVP wait for the envelope (`opened`), then rise out of a blur one line after another while the cover photo settles from 112%. On scroll the photo drifts down and the copy drifts up and fades.
- **Headings**: `SectionHeading` is a `Reveal` with the `heading` variant — the hairline (its `::before`) draws across from the left, then the title and lede rise.
- **Album** (`features/gallery/book`): a cloth-bound album. Cloth = the couple's deepened primary taken most of the way to `scrim`, so `scrim-ink` lettering always reads; gilt = `primary-light`. The cover sets the first photo in an arched, debossed window with the names in script. Every leaf turns in real 3D (`rotateY` motion value per leaf; z-index and page shading follow the turn frame by frame). From 768px it is an open two-page spread (a closed album slides so its board is centred); on phones one page at a time, a turned page swinging off past the spine. Tap a side, swipe, arrow keys / Home / End, or the round buttons with a page count and progress hairline. Only leaves within two of the open one render photos (eager: browsers skip lazy images inside 3D leaves). Tilts up off the table as it scrolls in.
- **Scroll motion**: card unfolds (`unfold`), countdown figures and story paragraphs stagger, venue facts slide in and the portrait wipes up (`clip`), order of events draws a thread down its left edge with a dot per row (`ScrollThread`), contacts slide in, footer rule draws. A gold reading hairline fills along the top (`ScrollProgress`). All off under reduced motion.
- **No labels above headings**, no tracked capitals: small labels are the body face in sentence case.
