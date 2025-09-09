# Repository Guidelines

## Project Structure & Module Organization
- `src/app/` Next.js App Router (routes, layouts, API routes under `src/app/api`).
- `src/components/` Reusable UI; prefer small, composable components.
- `src/lib/` Client/server utilities (Supabase, Clerk, helpers), `src/types/` shared types, `src/utils/` helpers.
- `tests/` Playwright end-to-end specs (`*.spec.ts`).
- `public/` static assets; `docs/` supplemental docs; `supabase/` config; `database.types.ts` generated.

## Build, Test, and Development Commands
- `npm run dev` Start local dev server (Turbopack).
- `npm run build` Production build.
- `npm start` Serve production build.
- `npm run lint` ESLint (Next + TypeScript rules).
- `npm test` Run Playwright tests headless.
- `npm run test:ui` Playwright UI runner.
- `npm run test:debug` Playwright with debugger.
- `npm run gen:types` Regenerate Supabase types → `database.types.ts`.

## Coding Style & Naming Conventions
- TypeScript-first; prefer explicit types on public APIs.
- Formatting: 2-space indent, single quotes, semicolons; keep files under ~300 lines.
- Components: PascalCase files (`PatientTable.tsx`), hooks `useXxx.ts`, utility functions camelCase.
- Pages/routes: folder and file names kebab-case in `src/app/` to match URLs.
- Prefer named exports; default only for pages and singletons.

## Testing Guidelines
- Framework: Playwright (`tests/*.spec.ts`). Use stable selectors (data-testid) and avoid brittle text selectors.
- Run locally via `npm test` (spins dev server via Playwright config). Use `test:ui` to debug.
- Cover critical user flows (auth, chatbot v2, printing); add happy-path and one failure case.
- Place test fixtures under `tests/` and keep specs independent/parallel-safe.

## Commit & Pull Request Guidelines
- Commits follow Conventional Commits used here: `feat:`, `fix:`, `refactor:`, optional scope (`feat(chatbotv2): ...`). English or Korean is acceptable.
- PRs: concise description, linked issues, before/after screenshots for UI, test plan, and risk notes.
- CI hygiene: run `npm run lint` and `npm test` locally; ensure no `test.only` or console noise.

## Security & Configuration Tips
- Secrets live in `.env.local` / `.env.production`; never commit them. Update `.env.example` when adding vars.
- After DB schema changes, run `npm run gen:types` and update usages.
