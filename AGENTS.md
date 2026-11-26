<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## MVP Guardrails
- **No Auth:** Do not implement login, signup, or Supabase Auth. Treat the app as a single-user demo.
- **Database:** Always read `supabase/schema.sql` before writing any Supabase queries or TypeScript types. Never guess table or column names. If a feature needs a new column or table, update `supabase/schema.sql` first and tell the user to run the SQL in Supabase.
- **Stack:** Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, `@supabase/supabase-js`.
- **Testing:** Use Vitest (`npm test`). Do NOT install Playwright or Cypress. Write unit tests for pure business logic
- **Scope:** Keep solutions simple, clean, and demo-ready. Avoid over-engineering.

## UI Guidelines
- **Components:** Use shadcn/ui first (`npx shadcn@latest add <component>`). Don't hand-build buttons, inputs, dialogs, etc. Use `lucide-react` for icons.
- **Styling:** Tailwind utility classes only. No custom CSS or inline styles. Use theme tokens (`bg-background`, `text-muted-foreground`), not hardcoded colors, and `cn()` for conditional classes.
- **Layout:** Mobile-first and responsive. Keep spacing and typography consistent across pages.
- **States:** Every data-driven view must handle loading, empty, and error states. Use toasts (`sonner`) for action feedback.
- **Components architecture:** Server Components by default. Add `"use client"` only when you need state, effects, or event handlers.
- **Accessibility:** Semantic HTML, labels on all inputs, alt text on images.

## Project State
- Early-stage scaffold: `src/app/page.tsx` is still the create-next-app placeholder. Feature slices live in `docs/tasks/`; only the demo identity, dev switcher, and request-rule helpers exist in `src/` so far.
- `supabase/schema.sql` defines `users`, `listings`, `flatmate_requirements`, and `contact_requests`.
- `docs/PRD.md` is the product spec, but it describes Google auth and owner/user roles. The **No Auth** guardrail above overrides it for this MVP; use the demo identity approach below.
- Default branch is `master`; `opencode/skills/pr-writer` assumes `main`.

## Commands
- `npm run dev`, `npm run build`, `npm start`
- `npx eslint .` — use this for linting. `npm run lint` is broken because `next lint` was removed in Next.js 16.
- `npx tsc --noEmit` — fast typecheck; `next build` also runs TypeScript.
- `npm test` — Vitest. `vite` is installed and `vitest.config.mts` maps the `@/` alias. Write unit tests for pure business logic.

## Stack Notes
- Next.js 16.4.6 App Router; Turbopack is the default for dev and build. `cacheComponents` and `partialPrefetching` are enabled in `next.config.ts`: data fetching is dynamic by default, opt into caching with `use cache`, and wrap dynamic data in Suspense. Read the bundled docs before changing caching or routing.
- Tailwind CSS v4 is CSS-first: theme tokens live in `src/app/globals.css`; there is no `tailwind.config.*`. The Turbopack CSS loader is configured in `next.config.ts`.
- shadcn/ui uses the `base-nova` style on Base UI (`@base-ui/react`), not Radix.
- `cn` is imported directly from the `cn` package in UI components, not from `@/lib/utils`; `src/lib/utils.ts` only re-exports it. `@/*` maps to `src/*`.
- `sonner` is required for toasts but is not installed yet; add it before importing.

## Supabase
- Use `@supabase/supabase-js`. Env vars are `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (not `..._ANON_KEY`). `.env.local` is gitignored.
- `supabase/schema.sql` is the schema source of truth (4 tables: `users`, `listings`, `flatmate_requirements`, `contact_requests`). Read it before writing queries or types. If a feature needs a schema change, update it first and tell the user to run the SQL in Supabase.

## Demo Identity (No Auth)
- `users` is an application table, not Supabase Auth. Never add login, signup, or Supabase Auth.
- `getCurrentUser()` in `src/lib/current-user.ts` resolves the current demo user from `NEXT_PUBLIC_DEMO_USER_ID`, the dev switcher's localStorage selection, or the first seeded user as a fallback.
- `DevUserSwitcher` in `src/components/dev-user-switcher.tsx` is development-only. It lists `users` rows and stores the selected ID in localStorage. If no users exist, it shows “No demo user found, seed the users table.”
- There is no RLS or auth. Enforce contact privacy and request rules in app code with the pure helpers in `src/lib/request-rules.ts`:
  - hide phone/email until a contact request is `accepted`;
  - allow only one pending request per user per post;
  - block self-requests and requests from owners.
