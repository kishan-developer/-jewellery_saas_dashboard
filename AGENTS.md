## Project notes

- Commands (run from `Dashboard/`): `npm run dev` (port 3001), `npm run lint`, `npm run build`. Verify changes with lint + build.
- Stack mirrors `FrontEnd/`: Next.js 16 App Router (Cache Components), TypeScript, Tailwind v4. Gold theme tokens (taken from the logo) and `.card`/`.table` classes are in `src/app/globals.css`.
- The `@store/*` alias points at `../FrontEnd/src/*` (Turbopack root is the repo root), so catalogue, site name and price formatting come straight from the storefront.
- Sales, orders, customers and traffic in `src/lib/analytics.ts` are deterministic sample data generated from a seeded PRNG; replace them with real queries once `BackEnd/` exists.
- Charts are hand-written SVG/CSS in `src/components/charts.tsx`; no chart library is installed.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
- Sidebar menus are defined per role in `src/lib/navigation.ts`. The role switcher and collapsed state are stored in localStorage (`src/lib/session.ts`); there is no auth, so roles only change the menu and do not restrict access.
- Only `/`, `/products`, `/orders` and `/customers` are real pages. Every other menu item is served by the placeholder route `src/app/[module]/page.tsx`; add a real route folder with the same slug to replace one.
- If theme changes in `globals.css` do not show up in `npm run dev`, the dev stylesheet is stale: stop the server, delete `.next`, and start it again.
