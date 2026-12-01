<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Project rules

- Read `README.md` for the architecture and `docs/design-system.md` before any UI work.
- **Layers**: features never import each other. `lib/`, `domain/`, `components/`, `hooks/` and `stores/` never import features or routes. ESLint `boundaries` enforces both. Only `src/app` composes features.
- **Data**: the browser calls only this app's `/api/*` routes. Anything that reaches the backend goes through `lib/backend.server.ts`.
- **Validation**: new backend fields get a zod schema in `src/domain`. URLs from wedding data go through `lib/safe-url.ts`.
- **Shape checks**: client code never uses `as` on server data. Use a shape guard with `apiRequest`.
- **Styling**: components use semantic tokens only (`bg-background`, `text-primary-ink`, `text-muted-foreground`…). No raw hex values and no `--wd-*` variables in components. Text colours must come from contrast-guarded tokens.
- **Motion**: use `m.*` from framer-motion (it's in `LazyMotion strict`, so `motion.*` throws). Respect `useReducedMotion`. Never use infinite animations on interactive elements.
- **Accessibility**: touch targets ≥ 44px. Visible text must match the accessible name. Icon-only buttons need an `aria-label`.
- **Before committing**: run `npm run lint && npm run typecheck && npm test`. Run `npm run test:e2e` for UI or security changes.
