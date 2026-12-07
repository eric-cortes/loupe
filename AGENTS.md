# AGENTS.md

Guidance for AI coding agents working in this repository. Follow these rules in every task.

## Overview

Loupe is a conversational curator agent over an editorial photo archive. A user describes a
brief in plain language; a Python (LangChain + OpenAI) agent translates it into structured +
semantic search over a Postgres/pgvector archive and answers conversationally with matching
frames. The frontend is a single-page React chat UI (Vite + Tailwind 4 + Base UI); the Python
FastAPI API serves both `/chat` and the built frontend from `api/static`.

- Frontend routes: TanStack Router file-based directory routes in `frontend/src/routes/` (plugin in `vite.config.ts`); each page's code lives in its route file; `frontend/src/routeTree.gen.ts` is generated on dev/build, committed, never edited; non-route files there start with `-`.

## Commands

- This is a **pnpm workspace**. Use pnpm only (`pnpm`, `pnpm exec`, `pnpm dlx`); never npm, npx or yarn. Node 26 comes
  from `.nvmrc`; pnpm 12.26.0 is pinned via `packageManager` in both package manifests.
  `pnpm-workspace.yaml` uses `allowBuilds` for esbuild and lefthook.
- Install: `pnpm install --frozen-lockfile` (CI) / `pnpm install` (local).
- Dev frontend: `pnpm dev` (Vite on :5180, proxies `/chat`, `/health` and `/images` to the API on :8000).
- Build frontend (outputs to `api/static`): `pnpm build`.
- Lint / fix lint: `pnpm lint` / `pnpm lint:fix`.
- Format / check format: `pnpm format` / `pnpm format:check` (Prettier, no semicolons,
  single quotes, two spaces, ES5 trailing commas, print width 100, arrow parens avoid).
- Typecheck: `pnpm typecheck`.
- Unit tests: `pnpm test` (Vitest, jsdom).
- E2E tests: `pnpm e2e` (Playwright).
- Full validation: `pnpm validate` (lint → format check → typecheck → Tailwind check; tests run separately).
- Git hooks are managed by **lefthook** (`lefthook.yaml`), installed via the root `prepare`
  script. Do not use `.githooks`.
- Prepare runs `git rev-parse --is-inside-work-tree >/dev/null 2>&1 || exit 0; lefthook install`.
  Sequential pre-commit commands: `commit-safety`, `format`, `lint-fix`, `tailwind`;
  pre-push runs `validate`.
- ESLint: `frontend/eslint.config.mjs`; Vitest setup: `frontend/vitest.setup.ts`.
- Playwright uses dev locally and build + preview in CI; CI reports HTML (never auto-open)
  and list output. Preview uses port 5180 and the same API proxies as dev.
- CI jobs: `validate` (Lint, typecheck, test, build; install → validate → Playwright Chromium install → test → build), `python`, `actionlint` (Lint workflows),
  `secret-scan` (Secret scan (gitleaks)), `e2e` (E2E). Checkout, setup-node, setup-python,
  and upload-artifact use v7; pnpm/action-setup uses v6. Tool images: actionlint 1.7.12,
  gitleaks v8.30.1. E2E depends on validate and uploads failure reports for 14 days.
- Copy `.env.example` to `.env` for local database/API configuration.

## Collaboration

- Talk by default; do not edit files or run commands until asked. Read-only commands are OK.
- Never install tools or packages without asking.
- Before editing, check git status; never overwrite changes you did not make.
- Never describe a change as clean or passing unless you ran the check and saw its result.
- Explain any rule exception in your reply and a code comment.

## Gotchas

- Python code lives in `api/`, `agents/`, `ingest/`, `eval/`, `tests/`, `sql/`. It is
  **preserved as-is**: never rewrite, refactor, or restructure the backend. Keep Python CI
  coverage (ruff, pytest, Postgres service, schema application) intact.
- `catalog/`, `eval/results/`, and `.env` must never be committed. Secret-pattern scanning
  runs pre-commit; never weaken it. Never read or expose `.env` contents, catalog data, or
  generated `api/static` output.
- Never stage, commit, push, reset, clean, or switch branches unless explicitly asked.
- Do not run installs, builds, checks, or tests unless the task authorizes them, and never
  claim a check passed that did not run.

## Frontend rules

- File naming: components are `PascalCase.tsx` in `frontend/src/components/` (shared UI under
  `components/UI/`); hooks use camelCase, other code uses kebab-case. Tests are
  `<name>.test.ts(x)` next to the file, one test file per component.
- Styling is **Tailwind-first**: no separate CSS files beyond `frontend/src/styles.css`, no
  appearance-only inline `style` props or `<style>` tags, no `!important`, no free-standing
  `@apply`. `styles.css` may only contain approved Tailwind 4 features (`@import 'tailwindcss'`, `@theme`/`@theme inline`, `@custom-variant`, `@utility` built with
  `@apply`, `@source`, keyframes registered through `--animate-*` tokens, and `:root`
  variant-backed theme variables). No Tailwind 3 config or `@tailwind` directives.
- Combine classes with the shared `cn` helper (`frontend/src/lib/cn.ts`), never by string
  concatenation.
- Use **Base UI** components for interactive primitives via `components/UI`. Do not invent
  abstractions for primitives the app does not use. Preserve stable dimensions while
  loading/disabled; no layout shift.
- Reduced motion: `MotionConfig reducedMotion="user"`, `useReducedMotion` when an effect must
  be disabled, and `motion-safe:` classes for Tailwind transitions/animations. Smooth
  scrolling must fall back to `auto` under reduced motion.
- **English only.** All user-facing text (labels, placeholders, buttons, status/error copy,
  accessible names, page metadata) comes from JSON messages under `frontend/messages/en/`,
  one namespace per page part, consumed through `use-intl`. No text typed directly in
  TS/TSX/HTML. No locale routing.
- Accessibility: semantic HTML and landmarks, accessible names/relationships, keyboard
  support, visible focus, minimum target sizes, status/error announcements (`role="status"` /
  `role="alert"`), responsive reflow, no motion trap.
- Keep the single-page chat experience and the existing visual identity (canvas / surface /
  line / ink / brand / danger theme tokens).
- No Tailwind `!` modifier; never edit `check-tailwind.mjs` to make it pass.
- Reuse shared UI components and existing styles; no one-off copies.
- No hex or arbitrary color values; use theme tokens.
- Icons must come from an icon library; never hand-draw SVG icons.
- Do not touch the DOM directly in React; render metadata with React 19 title/meta elements.
- Check every UI state. Keep state where it is used; do not memoize by default.

## Documentation

- Keep `docs/app-overview.html` accurate when behavior, stack, or commands change.
- Do not make unsupported claims in code, docs, or reports; describe what actually exists.

## Tests

- Every component, shared UI component, function, and store behavior gets colocated tests
  when touched. Cover rendering, keyboard/form submission, disabled/sending states,
  error/status output, translations, reduced-motion behavior, and representative async
  success/failure. Use the shared intl test provider with the real English messages.
- No Storybook: do not add Storybook packages, config, or story files.

## Additional UI standards

- Add test setup only after user approval. Now that test setup exists, every new component,
  hook or function gets its own tests in the same change.
- Theme tokens (colors, fonts) are defined in `@theme` in `frontend/src/styles.css`.
  Use the theme's color names or Tailwind's standard colors; no #hex, arbitrary color
  values or `dark:` for colors. Ordinary actions and selected states use `action`,
  `action-hover` and `action-fg`; brand-colored text uses `brand-ink`. Text aims for
  at least 4.5:1 contrast.
- Use Base UI for every UI part it has. If it has no fitting part, say so clearly before
  building one yourself.
- Reuse existing styles: copy classes from a component that does the same job. For the
  first component of a kind, use sizes from the Tailwind default scale. Never invent
  arbitrary sizes like `text-[13px]`.
- Animations and in-view checks use Motion (`motion/react`); no hand-written
  IntersectionObserver hooks. Simple transitions use Tailwind classes with `motion-safe:`.
- Check every UI state (loading, empty, error, disabled). Each shows something meant for
  the user, never internal codes or raw errors. No layout jumps or shifts between states.
  `Button` uses `loadingLabel` to reserve both label widths and expose the active label.
- Before a UI change, check it against `/Users/work/Repositories/personal/audits` (start
  with `audits/README.md`, then `react-ui-components/`). If a change conflicts with a rule
  there, say so and ask first.
- Keep state in the component that uses it. Move it up only when several components need it.
- Re-renders are normal. Avoid remounts and full page reloads.
- Don't add memo by default. Only when a measured slowdown needs it.
- Don't touch the DOM directly in React (`document.getElementById`, `querySelector`,
  `window.scrollTo` on `document.body` and the like). Use state, props and refs.
  Only as a last resort.
- When you use an exception to any of these rules, explain why in your reply and in a
  short code comment next to it.
