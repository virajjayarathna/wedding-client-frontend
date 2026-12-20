# wedding-client-frontend

The guest invitation site. Each guest opens a private link (`/invite/<token>`), usually from WhatsApp, to see their invitation, the venue and the day's timeline, and to RSVP. The site is mobile-first and themed per couple.

## Stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript (strict) |
| Server state | TanStack Query: the page is rendered on the server and its data handed to the client |
| UI state | Zustand (`src/stores`) |
| UI | shadcn/ui (Radix, vaul) + Tailwind v4, tokens in `docs/design-system.md` |
| Forms | react-hook-form + zod |
| Motion | framer-motion through `LazyMotion` (`m` components), with reduced-motion support |
| Tests | Vitest + Testing Library, Playwright + axe |

Patterns come from Gold-app `user-web` and the admin frontend: feature folders, one `ApiError` type, shape-checked responses, query defaults that don't retry 4xx, and ESLint `security` + `boundaries`.

## Layout

```
src/
  app/              routes only compose; api/ = route handlers that proxy to the backend
    invite/[token]/   page (server: fetch, theme, hydrate) + invite-view (composition root)
    api/invite/[token]/   GET invite · POST rsvp · GET pdf
  features/<x>/     one folder per section: components, hooks, api, pure model
  domain/           invite + RSVP schemas (zod) and pure domain logic
  components/       ui/ (shadcn), layout/, media/, state/
  lib/              backend.server, env.server, csp, safe-url, theme, format, query client…
  stores/           zustand
  hooks/            shared hooks
```

Rules (enforced by ESLint `boundaries`):
- Features never import other features. Shared code lives in `lib/`, `domain/` or `components/`.
- `lib/`, `domain/`, `components/`, `hooks/` and `stores/` never import features or routes.
- Route files only compose. Hooks fetch or mutate. Components render. `domain/` and `*/model` are pure functions.

## How data flows

1. `page.tsx` (server) calls `getInvite(token)`, which uses `backendFetch` and then parses the response with zod. URLs are sanitised during that parse.
2. The theme is resolved on the server and inlined as `:root{--wd-*}`, so there is no flash of the default palette.
3. The parsed invite seeds a per-request QueryClient, which is handed to the client with `HydrationBoundary`. The client makes no request on first load.
4. The browser only ever calls this app's `/api/*` routes, never the backend directly. `connect-src 'self'` enforces this.

## Security

- **CSP**: a per-request nonce plus `strict-dynamic` (`src/proxy.ts`, `lib/csp.ts`). Scripts never get `unsafe-inline`.
- **Headers**: `Referrer-Policy: no-referrer` (the token is in the URL), XFO DENY, nosniff, Permissions-Policy, COOP, HSTS, `X-Robots-Tag: noindex`, and `no-store` on invite and API responses.
- **Untrusted wedding data**: zod parses it at the server boundary. Links must be https and media must be http(s). Theme colours and fonts are allow-listed. `tel:` and `wa.me` links are built from digits only.
- **RSVP route**: rejects foreign `Origin`, requires JSON, caps body size, validates the request, and returns curated error text only.
- **Backend rate limits**: the server forwards the guest IP along with `INTERNAL_API_KEY`, so the backend throttles each guest rather than this server.
- **Fonts**: self-hosted from `src/assets/fonts` with `next/font/local`. No third-party request carries the guest's URL.

## Environment

See `.env.example`.

| Var | Where | Notes |
|---|---|---|
| `API_BASE_URL` | server | e.g. `https://api.example.com/v1`. Falls back to the old `NEXT_PUBLIC_API_URL` |
| `SITE_URL` | server | Public origin for `og:image` (`metadataBase`). Falls back to `NEXT_PUBLIC_SITE_URL` |
| `INTERNAL_API_KEY` | server | ≥ 16 characters. Must equal the backend's `INTERNAL_API_KEY` |
| `NEXT_PUBLIC_MEDIA_HOSTS` | build | Origins the image optimiser may fetch from (S3 / CloudFront) |

Deploy notes:
- Set the same `INTERNAL_API_KEY` on both apps.
- Nginx must set `X-Real-IP` (or `X-Forwarded-For`) for the guest IP.

## Scripts

```sh
npm run dev          # next dev
npm run build        # next build
npm start            # next start
npm run lint         # eslint (security + boundaries)
npm run typecheck    # next typegen && tsc
npm test             # vitest
npm run test:e2e     # playwright: builds, starts e2e/mock-backend.mts + app on :3110
```

To preview locally without the real backend, run these two commands:
- `node e2e/mock-backend.mts`
- `API_BASE_URL=http://localhost:4100/v1 npm run dev`

Then open `/invite/valid-token-0001`. Other fixture tokens are listed in `e2e/support.ts`.

## Docs

- `docs/design-system.md`: tokens, typography, motion and accessibility rules.
