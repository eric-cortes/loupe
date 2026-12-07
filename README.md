# Loupe

A conversational curator agent over an editorial photo archive. Describe a
brief in plain language — a campaign, a mood, a story you're building — and
an LLM agent translates it into structured + semantic search, grounded in
the photographer's own Lightroom metadata (EXIF, star ratings, keywords,
IPTC captions), and answers conversationally, citing specific frames.

Built and tested against the author's own Lightroom catalog of editorial
and documentary work.

## License

The code in this repository is MIT licensed (see `LICENSE`). The photo
archive itself — images, captions, keywords, and EXIF/IPTC metadata — is not
distributed here and remains © Eric Cortes, all rights reserved.

## Stack

- **Postgres + pgvector** — metadata, keywords, collections, and embeddings in one schema
- **LangChain (`create_agent`) + OpenAI (`gpt-4o-mini`)** — two-agent pipeline: a _planner_ agent (`agents/planner.py`) decomposes a brief into `search_archive` tool calls (semantic query + EXIF/keyword/collection filters); a _curator_ agent (`agents/curator.py`) answers grounded only in what was retrieved, or hands refinement instructions back to the planner for one more round if the results are too thin — orchestrated in `agents/orchestrator.py`
- **FastAPI + Vite/React/Tailwind 4/Base UI chat UI** — `/chat` endpoint, conversation history kept client-side; English-only UI text lives in `frontend/messages/en/` (use-intl JSON, one namespace per page part)
- **Docker Compose** — Postgres + API for local dev
- **GitHub Actions CI** — frontend validation (typecheck, ESLint, Prettier, Tailwind), separate Vitest tests, Python ruff + pytest against Postgres, actionlint, gitleaks, and Playwright E2E for PRs into `main`

**There is no Storybook** — component coverage is provided by Vitest unit tests
(colocated `*.test.tsx`) and Playwright E2E tests only.

## Status

- Metadata ingestion from the `.lrcat` catalog — done, verified against a real production catalog (`ingest/lrcat_reader.py`)
- Baseline keyword-retrieval eval (full-text search, no ML) — done, see `eval/results/keyword_retrieval_baseline.csv`
- Caption/keyword text embeddings (OpenAI) + pgvector semantic search — implemented (`ingest/embed_captions.py`), not yet run against the live archive
- Planner/curator agent pipeline + FastAPI + Docker + CI — implemented and tested (orchestration logic covered by mocked unit tests in `tests/test_orchestrator.py`); needs an API key for the configured LLM provider (OpenAI by default) to actually call the model
- SigLIP image embeddings (real pixel access, not just captions) — blocked on source images not currently being mounted/accessible

## Repository layout

- pnpm workspace: the frontend is the `frontend/` package; Node 26 in `.nvmrc`, pnpm 12.25.1 pinned via `packageManager` in both manifests. `pnpm-workspace.yaml` allows esbuild and lefthook builds through `allowBuilds`.
- Git hooks: `lefthook.yaml` (installed by `pnpm prepare`), blocking catalog/eval-output/`.env` paths and scanning staged diffs for secret patterns, plus staged Prettier/ESLint fixes and a pre-push `pnpm validate`.
- Prepare runs `git rev-parse --is-inside-work-tree >/dev/null 2>&1 || exit 0; lefthook install`. Sequential pre-commit commands are `commit-safety`, `format`, `lint-fix`, `tailwind`; pre-push runs `validate`.
- ESLint configuration: `frontend/eslint.config.mjs`; Vitest setup: `frontend/vitest.setup.ts`.
- Playwright starts dev locally and builds then previews in CI on :5180 with the same API proxies. CI reporters are HTML (`open: never`) and list; local output uses list.

## Commands

Run from the repository root (pnpm only — no npm/yarn):

```
pnpm install            # install workspace dependencies
pnpm dev                # Vite dev server on :5180 (proxies /chat, /health and /images to :8000)
pnpm build              # build the frontend into api/static/
pnpm start              # preview the built frontend
pnpm lint               # ESLint (pnpm lint:fix to autofix)
pnpm format             # Prettier (pnpm format:check to verify)
pnpm typecheck          # TypeScript project references
pnpm test               # Vitest unit tests
pnpm e2e                # Playwright E2E tests
pnpm validate           # lint + format check + typecheck + Tailwind check
```

## Running locally

```
cp .env.example .env   # fill in the API key for your LLM provider (OpenAI by default)
docker compose up -d   # Postgres + pgvector, schema auto-applied

python -m venv .venv && .venv/bin/pip install -r requirements.txt

# one-time ingestion from your Lightroom catalog
.venv/bin/python ingest/lrcat_reader.py "/path/to/catalog.lrcat"
.venv/bin/python ingest/embed_captions.py

pnpm install && pnpm build   # builds into api/static/

.venv/bin/uvicorn api.main:app --port 8000
```

Open http://localhost:8000

For frontend development with hot reload, run `pnpm dev` (port 5180) alongside
the API on port 8000 — Vite proxies `/chat`, `/health` and `/images` to it. Rerun
`pnpm build` to refresh `api/static/` for the single-origin FastAPI setup.

## Frontend behavior

Shared primitives are `frontend/src/components/UI/Button.tsx` and `Textarea.tsx`.
Button reserves space for both labels with `loadingLabel`, displaying Send or Sending.
Theme colors live in `frontend/src/styles.css`: action, action-hover and action-fg
serve ordinary actions and selected states; brand-ink serves brand-colored text.
The decorative brand color stays unchanged. Text aims for at least 4.5:1 contrast.
The thread scrolls through an end-marker ref with `scrollIntoView`, using smooth
scrolling normally and auto under reduced motion.

Network errors show “Couldn't reach the curator. Check your connection and try again.”
Server errors show “The curator couldn't answer (error {status}). Please try again.”
Raw error details remain internal.

## Internationalization

The UI is **English only** (no locale routing). All user-facing text — labels,
placeholders, buttons, status/error copy, accessible names, page metadata —
comes from JSON files in `frontend/messages/en/`, one namespace per page part
(`nav`, `hero`, `composer`, `inspector`, `match`, `error`, `metadata`, `a11y`),
consumed through `use-intl` via `frontend/src/i18n/`.

## CI

`ci.yml` runs on all PRs, pushes to `main`/`development`, and manual dispatch:

- **validate** (Lint, typecheck, test, build) — frozen pnpm install, `pnpm validate`, `pnpm --dir frontend exec playwright install --with-deps chromium`, `pnpm test`, `pnpm build`
- **python** — ruff, schema application, pytest against a pgvector Postgres service
- **actionlint** (Lint workflows) / **secret-scan** (Secret scan (gitleaks)) — Docker images pinned to actionlint 1.7.12 and gitleaks v8.30.1
- **e2e** (E2E) — depends on validate; Playwright (Chromium) only for PRs into `main` or `workflow_dispatch`, with a 15-minute timeout and failure reports retained for 14 days

Checkout, setup-node, setup-python, and upload-artifact use v7; pnpm/action-setup uses v6
and reads `packageManager`. Node setup reads `.nvmrc` and caches pnpm. Permissions are
`contents: read`; concurrency uses `ci-${{ github.workflow }}-${{ github.ref }}` with cancellation.

## Eval

```
.venv/bin/python eval/keyword_retrieval_eval.py
```

Holds out Lightroom keywords, uses each as a query against the full-text
baseline (captions only — keywords are never indexed), and reports
precision@k, recall@k, and MRR against the images actually tagged with each
keyword. Numbers are honestly low right now: only a small minority of images
have a caption at all, so this baseline is really measuring caption coverage.
It's the number embeddings need to beat.
