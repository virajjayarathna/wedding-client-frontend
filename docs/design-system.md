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
| Eyebrow | `.eyebrow` | 0.72rem, 600 weight, 0.32em tracking, uppercase, `primary-ink` |

- Fonts are self-hosted with `next/font` (`app/fonts.ts`). There are no requests to Google at runtime.
- Font sizes use `clamp()`. Headings use `text-wrap: balance`.

## Layout and rhythm

- Section padding is `--section-y`, which is `clamp(4.5rem, 10vw, 8rem)`.
- Max widths: content `72rem`, prose `38rem`.
- Every section has the same structure: eyebrow, heading, hairline ornament, then content.
- Targets: 375 / 768 / 1024 / 1440. On mobile, content sits in one centred column.

## Components

- `components/ui/*` are shadcn primitives restyled to the tokens.
- Buttons are pill-shaped and at least 44px tall. Variants: `default` (solid), `outline` (ornament border), `ghost`, `link` (`primary-ink`, underlined with an ornament colour).
- Inputs are 48px tall with 16px text, so iOS doesn't zoom in on focus. The focus ring is the theme's `ring`.
- The RSVP form opens in a `Drawer` (vaul): a bottom sheet on mobile, centred on desktop.

## Motion

- Easing: `--ease-out` (expo-out). Durations: 150, 250 and 600ms.
- No more than 1–2 animated elements per view. Reveal-on-scroll uses fade plus an 8–16px rise, played once.
- The envelope and the gallery book are the only signature animations.
- `prefers-reduced-motion` turns off transitions and keyframes globally. Components also check `useReducedMotion()` and skip parallax and particles.

## Accessibility checklist

- AA contrast for every preset and any admin-chosen colours (tested).
- Visible focus on every interactive element (`:focus-visible` with `primary-ink`).
- Touch targets of at least 44px with at least 8px between them. Pinch-zoom is never disabled.
- Icons are lucide SVGs, never emoji. Icon-only buttons have an `aria-label`.
- Images have meaningful `alt` text; decorative ones use `alt=""`.
