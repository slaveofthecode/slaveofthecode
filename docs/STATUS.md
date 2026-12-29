# STATUS

Agent memory. Read at the start of every session; update at the end of every task.

## Done
- PR-1 (`chore/harness`) merged into `v2` (PR #7, merge `8c73048`): v2 harness —
  `AGENTS.md`, `CLAUDE.md`, root `opencode.json`, `docs/workflows/*`,
  `.opencode/command/` + `.claude/commands/` wrappers, `.github/pull_request_template.md`,
  `docs/{STATUS,learnings,architecture}.md`, `docs/decisions/ADR-0001..0005`, and
  `BOOTSTRAP.md` moved to `docs/BOOTSTRAP.md`.
- Privacy fix: `content-source/` gitignored; the resume PDF was removed from the
  branch history and `chore/harness` was rewritten to a single clean commit.
- PR-2 (`chore/workspace-scaffold`) merged into `v2` (PR #8, merge `f040ba1`, commit
  `7320aa8`): moved the v1 Astro portfolio to `legacy/` (git mv); deleted the v1 harness
  (`.harness/`, v1 subagents, `.cursor`); created Bun workspaces (`apps/*`, `packages/*`),
  root scripts (`--filter`), `tsconfig.base.json`, `biome.json`, empty
  `@portfolio/{content,web,api}` with `package.json`/`tsconfig.json`/`AGENTS.md`,
  `scripts/check-boundaries.ts` and `.github/workflows/ci.yml`. `bun install` + lint +
  typecheck + test + build + check:boundaries pass; the boundary script was proven to fail
  on a forbidden `@portfolio/web` → `@portfolio/api` import, then reverted.

- PR-3 (`feat/content-schemas`) merged into `v2` (PR #9, merge `8ebb3d1`, commit `5d3ffad`):
  Zod schemas, `getContent(locale)` loader (static JSON imports, no `fs`), placeholder
  fixtures, 22 schema + en/es parity + loader tests. `zod@^3.23.8`; `@types/bun` at root.
- PR-4 (`feat/ingest-resume`) merged into `v2` (PR #10, merge `ae33d2c`, commit `013e4db`):
  - `packages/content/scripts/extract-resume.ts` (unpdf dev-dep) → `content-source/resume.txt`;
    root script `ingest:extract`. Node-compatible file resolution; logs only page/char counts.
  - Real `data/en/*.json` from the PDF text (profile, 14 experience entries, 7 skill groups,
    2 languages, education, certifications); `data/es/*.json` is a **draft translation**
    (non-text fields identical — enforced by parity tests).
  - Schema tweaks to fit real data: `experience[].summary` optional; `education[]` dates and
    `certifications[].date` accept `YYYY` or `YYYY-MM`; new `certifications[]` collection.
  - `docs/ingest-notes.md` with open questions for the human. `now[]` stays mock until PR-7.
  - 30 tests total.

- PR-5 (`feat/web-base`) merged into `v2` (PR #11, merge `edd00d9`, commit `5841501`):
  - Astro 7 + Tailwind 4 static app: i18n (`/` en, `/es/` es), theme tokens (light/dark via
    `data-theme`, CSS vars `--app-*` mapped through `@theme inline`), `BaseLayout` SEO
    (canonical/hreflang/OG), no-flash theme script, skip link, `Header` (LanguageSwitcher +
    ThemeToggle), `Footer`, placeholder home pages, `favicon.svg`.
  - Fonts via `@fontsource/*` **latin subsets only** (8 woff/woff2 assets).
  - Two harness fixes needed for the suite to pass:
    - `scripts/check-boundaries.ts` had a bug: `internalPackage()` returned only `@portfolio`
      instead of `@portfolio/content`, so any internal import was flagged. Fixed to join the
      scope + name; guard re-verified to still fail on a forbidden `web → api` import.
    - Bun does not materialize `@emnapi/core`'s bundled transitive `@emnapi/wasi-threads`, so
      `astro check` failed to import. Workaround: root devDependency `@emnapi/wasi-threads`
      (proposal logged in `docs/learnings.md`).

- PR-6 (`feat/web-cv-sections`) merged into `v2` (PR #12, commit `677dc51`), all checks green
  (35 tests):
  - Renders every CV section from `@portfolio/content` (no data touched): hero `Profile` plus
    `Experience`, `Skills`, `Languages`, `Education`, `Certifications`, each in a `Section`
    wrapper (anchor `id`, `aria-labelledby`, `h2`).
  - `Header` gets anchor nav (`experience`/`skills`/`education`, hidden on mobile).
  - `src/lib/dates.ts` formats `YYYY` / `YYYY-MM` per locale (`formatPoint`/`formatRange`);
    `Present`/`Actualidad` label from UI strings; `apps/web/test/dates.test.ts` (5 tests).
  - i18n: added `nav.certifications` + `cv.{links,present}`; removed unused `home.intro`.
  - `apps/web/tsconfig.json` now includes `test/` and the `bun` types so tests typecheck.
  - Build renders both locales; preview smoke test `/` and `/es/` → 200.

- PR-7 (`feat/now-and-branding`) merged into `v2` (PR #13, merge `823a2db`, commit `877009f`),
  all checks green (38 tests), build + preview smoke (`/`, `/es/`, `/portrait.png`) → 200:
  - Fonts swapped to **Chakra Petch** (headings) + **Space Mono** (body/mono); removed Zen Kaku
    Gothic New, Cutive Mono, Rubik Mono One; latin subsets only.
  - Portrait `apps/web/public/portrait.png` (108×108, extracted from the PDF) shown as a round
    avatar in the `Profile` hero.
  - New `components/Icon.astro` (inline SVG github/linkedin/globe/thinking; no new dep) driven by
    `src/lib/links.ts` `iconName(url)`; used in `Profile` + `Footer` links. `links.test.ts`.
  - New `sections/Now.astro` + `NowCard` markup: progress bar (`role="progressbar"` +
    `aria-valuenow`), status badge, tags, links, "Updated <mes año>". `Section` gained an optional
    `icon`; the Now heading uses a "thinking" icon.
  - Real `now[]` in `data/en` + `data/es` (Commit Academy AWS/Cloud course, progress 11). EN text
    is my translation of the human-provided Spanish; human to review wording.
  - i18n: `nav.now` short (`Now`/`Ahora`) for the header anchor; `now.heading` long
    ("What I'm working on now" / “¿En qué ando ahora?”); `now.{updated,status,kind}` labels.
  - `apps/web/test/links.test.ts` (3 tests) for `iconName`.

- PR-8 (`feat/favicon-and-api-skeleton`) merged into `v2` (PR #14, merge `83f33a4`, commit
  `6210a7b`) — **combined** PR (human choice), all checks green (48 tests, 8 test files):
  - **Favicon from content:** new optional `profile.avatar` field (schema + `data/{en,es}` →
    `/portrait.png`). `BaseLayout` uses it for `<link rel="icon">`/`apple-touch-icon` (type by
    extension), else falls back to `/favicon.svg`. Removed the static `public/favicon.svg`.
  - **Initials fallback:** `src/lib/initials.ts` (first + last name → `GL`; single name → `G`) and
    `src/lib/favicon.ts` `renderInitialsIcon` (square SVG, escapes XML, token colors). New route
    `src/pages/favicon.svg.ts` serves the initials SVG. `Profile.astro` shows the avatar when
    present, else an initials monogram. Tests: `initials.test.ts` (5) + `favicon.test.ts` (2).
  - **`apps/api` skeleton:** layers `domain` (`health.ts`) → `application` (`get-health.ts`) →
    `adapters/http/router.ts` (web-standard `handleRequest(Request): Response`); `src/index.ts`
    re-exports it. Routes: `GET /health` → 200 `{status,service,timestamp}`, unknown → 404,
    non-GET `/health` → 405. `test/health.test.ts` (3). `apps/api/tsconfig.json` now includes
    `test/` with `types:["bun"]`. No Bun-only APIs; imports nothing internal.

- PR-9 (`feat/footer-links`) merged into `v2` (PR #15, merge `65214b6`, commit `b3a9581`), all
  checks green (48 tests), build OK:
  - Footer profile links (Portfolio/GitHub/LinkedIn) render as **icons only** (no text label),
    keeping `aria-label`/`title` for accessibility.
  - `Built with Astro` is now a link to the project repo (`REPO_URL` in `src/lib/links.ts`) with a
    new `heart-face` inline icon; i18n `footer.source` label (`Ver el código en GitHub` / `View
    the source on GitHub`).

- PR-10 (`feat/header-and-backtotop`) merged into `v2` (PR #16, merge `290dea8`, commit
  `653217a`), all checks green (48 tests):
  - Language switcher labels switched to abbreviations (superseded by PR-11).
  - `Header` became a **sticky** bar revealing the identity (avatar + name + headline) on scroll;
    `BackToTop.astro` bottom-left instant scroll-to-top.

- PR-11 (`feat/mobile-nav-and-labels`) merged into `v2` (PR #17, merge `c06cf26`, commit
  `5c4100b`), all checks green (48 tests), build + preview (`/`, `/es/`) → 200:
  - Language labels per locale: EN → `EN`/`SP`, ES → `IN`/`ES` (`language.{en,es}` in
    `src/i18n/{en,es}.ts`).
  - **Mobile menu:** added a `menu` icon + a `sm:hidden` hamburger button (`data-menu-toggle`,
    `aria-controls="mobile-nav"`, `aria-expanded`) and a collapsible mobile nav panel
    (`#mobile-nav`). JS in `Header.astro` toggles it (click, close on link click / Escape).
  - Moved the back-to-top button from bottom-left to **bottom-right** (`right-4`).

- PR-12 (`chore/cutover-main`) merged into `main` (PR #19, merge `d1c617b`), all checks green:
  removed `legacy/` (the v1 portfolio), cleaned its references (`biome.json`,
  `scripts/check-boundaries.ts`, `AGENTS.md`, `docs/architecture.md`) and added a root
  `vercel.json` so Vercel builds `apps/web` from the repo root. `main` is now the new site.

## Done (continued)
Merged into `main` after the cutover (see PRs #20/#21):
- **PR #20** (merge `9453551`): `feat/cv-contact-and-polish` + PDF→JSON ingest.
- **PR #21** (merge `b3bf134`): `feat/section-rules-and-ci`. Details:

- PR-15 (`feat/section-rules-and-ci`) merged from `main`@`9453551`; commit `7981670`,
  all checks green (48 tests), build OK:
  - CI (`.github/workflows/ci.yml`): the "Lint" step already ran Biome (`bun run lint` =
    `biome check .`); renamed it **"Biome (lint + format)"** and dropped the stale `v2` trigger
    (only `main` now).
  - Ingest pipeline now runs `biome format --write packages/content/data` after parsing
    (`bun run ingest` → `…:extract` + `…:parse` + `format:data`). The generator's pretty-printed
    JSON didn't match Biome's formatter, so generated data files failed `bun run lint`; it now
    matches (compact short arrays). Content is unchanged.
  - `Experience.astro`: removed the **per-row** `border-b` (and `last:border-b-0`); the section-level
    `Section` top rule (`border-t`) is the only separator now.
  - `Profile.astro`: moved the contact block (location / email / phone) out of the header row to
    **below the summary**, left-aligned, directly above the links list.
  - Also normalized `data/{en,es}/now.json` formatting (the human's hand-added "Linkzen" item was
    missing a trailing newline, which failed Biome); content untouched.

- PR-13 (`feat/cv-contact-and-polish`) branched from `main`@`d1c617b`; committed `26a6cb8` +
  `0560753` and pushed, all checks green (48 tests), build OK:
  - Profile hero now shows the PDF header data: `name` (replaces a non-PDF tagline), `headline`,
    `location` (map-pin icon) and `email` (mail icon, `mailto:`); Portfolio/GitHub/LinkedIn keep
    their icons.
  - Added an `email` field to `data/{en,es}/profile.json` (en/es parity kept).
  - Removed the non-PDF hero text "Hey, I build reliable software" / "Hola, construyo software
    confiable" (`i18n.home`).
  - Experience: distinguished the date (uppercase + tracking), the role/company text and the
    highlights (left-rule block) from the tech chips.
  - Footer: "Built with Astro" → "Built with" / "Hecho con" + a heart icon.
  - Location links out to Google Maps (`…/maps/search/?api=1&query=…`).
  - Dark theme lightened (`--app-bg` `#141516` → `#202126`, surface/border/muted bumped) so
    badges/labels stand out.
  - Languages section: removed the per-row bottom rule.
  - Subtle hover affordances: experience rows and skills groups fade in a left-ward
    background gradient on hover (`hover:bg-linear-to-l from-transparent to-surface`) with
    breathing-room padding; Now cards highlight their border (`hover:border-accent`).
  - "Now" stays the single optional collection (rendered only when `now.json` is non-empty).

- PR-14 (PDF→JSON ingest + photo + language switch off) — committed `3457dfd` on PR-13's branch;
  PR #20 open (base `main`), all checks green (48 tests), build OK:
   - New `packages/content/scripts/ingest-resume.ts`, run via `bun run ingest:parse` (or
     `bun run ingest` = `ingest:extract` + `ingest:parse`). Deterministic parser (no AI): maps
     `content-source/resume.txt` → the schema. `now.json` never touched; validates against
     `contentSchema`; prints counts only (no PII).
   - **`data/en` is rebuilt from the PDF; `data/es` keeps its hand-made translations.** Entries are
     matched across locales by a stable natural key (existing ids are reused), fields the PDF can't
     provide are carried over (`profile.links`, cert `issuer`/`date`), and noisier PDF wording is
     ignored when it only differs by punctuation/casing from the committed value (so `UT (Jest)`,
     `.NET Web API`, etc. survive). Files are only rewritten when their content actually changes
     (stable-stringify compare), so re-running the same PDF is a **no-op**.
  - **Format-tolerant section detection** (the human's ask): sections are found by keyword in any
    order — summary/profile/about/objective, experience (incl. work/employment/additional/other/
    prior), skills/technical stack/competencies, education (incl. combined "Education &
    Certifications"), certifications, languages. Experience parser splits `Company` from `Role`
    (seniority/role/tech word heuristics), handles both `Company` + `Role DateRange` and
    `Role DateRange` layouts, joins wrapped bullet continuations, and separates bullets from the
    trailing `A - B - C` tech list. A table-style skills section ("Category | Technologies",
    even when PDF-flattened) is grouped by known category labels, with a single-group fallback.
    Education/certifications split a combined section by whether the block has a date range.
  - **Photo extraction** (`extract-resume.ts`): pulls the largest photo-like embedded image from
    the PDF and writes `apps/web/public/portrait.png` via a dependency-free PNG encoder
    (`node:zlib`); removes the file when the PDF has no photo. The parser sets `profile.avatar`
    only if that file exists, so a photo-less resume makes Header/Profile show the **initials**
    monogram and BaseLayout fall back to `/favicon.svg`.
  - New optional `profile.phone` (schema + `tel:` link + `phone` icon in `Profile.astro`, `cv.phone`
    i18n). `certifications[].issuer` made **optional** (the PDF has no issuer) and
    `Certifications.astro` renders issuer/date only when present.
  - Language switching disabled: `LanguageSwitcher` removed from `Header` (the `/es` page + i18n
    strings still exist for now). SEO `<title>`/description derive from the content. `Languages`
    renders only when non-empty.
  - Ran the pipeline against the current `resume.pdf` (Gustavo Lopez): 14 jobs, 7 skill groups,
    1 education entry, 2 certifications, 2 languages, photo → `portrait.png`.


## Done (continued)
- `chore/cleanup-v1` merged into `main` via **PR #22** (merge `d8bb01d`): post-cutover cleanup of
  v1 leftovers.
  - Profile `README.md` refreshed: About Me, Projects (adds this living-CV repo), Tech Stack and
    Connect updated; the daily-GIF block is untouched.
  - `.github/workflows/update-readme.yml` fixed: modern actions (`checkout@v4`, `setup-node@v4`,
    Node 20); the useless `npm install` dropped (`update-readme.js` only uses `fs`); and — because
    `main` is branch-protected — the job now **opens a PR and merges it** with the built-in
    `GITHUB_TOKEN` instead of pushing to `main` (fixes the old `GH013` failure). Repo setting
    `actions/permissions/workflow.can_approve_pull_request_reviews` set to `true` (was `false`).
  - Docs realigned to `main` (cutover done): `AGENTS.md` (title + rules 3/4 + rule 10),
    `docs/workflows/{start-feature,open-pr}.md`, `docs/architecture.md`; ADR-0001/ADR-0005 marked
    superseded. PR-template checklist updated to the new contact-data policy.

## Done (continued)
- **PR #24** (`fix/readme-gif-merge-method`, merge `0a01e27`): the daily-GIF job now runs
  `gh pr merge --merge` (the `rs-validation-pr` ruleset only allows merge commits). Same PR
  restored the `Profile.astro` hero: contact block (location/email/phone) + links list moved
  back **inside the header row, below the headline** (above the summary). 48 tests green.
- **PR #25 + #26**: GIF regenerated and validated end-to-end (run `38801980654` success; the
  README GIF object changed `iIqmM5tTjmpOB9mpbn → MD0svLSDeudszrNrp0 → xT1XGJEEQTOvq7IW4g`).
  The earlier "no change" was a stale local clone, not a failure.
- **Release v2.0.0** published with curated notes (monorepo, content-driven, i18n, ingest, CI,
  daily GIF). `main` advanced to `de4e29e`. Remote branches reduced to `main` (+ the bot's
  `chore/readme-gif`).
- **PR #28** (`feat/recruiter-chat`, merge `f0941e1`, merged 2026-10-16): the recruiter chat —
  RAG over a SQLite vector store (**ADR-0006 supersedes ADR-0004** context stuffing). 89 tests
  green. Details:
  - **RAG core** `apps/api/src`: `domain/rag.ts` (`buildChunks(getContent(locale))` → one
    chunk per profile/role/skill-group/language/education/cert/now item; `cosineSimilarity`;
    `RagStore`), `domain/embedding-provider.ts`, `adapters/llm/gemini-embeddings.ts`
    (`:batchEmbedContents`), `adapters/rag/sqlite-store.ts` (**sql.js** WASM — no native
    build; opens the committed snapshot; brute-force cosine per locale).
  - **Chat** `domain/{chat,system-prompt,llm-provider}`, `application/answer-question.ts`
    (embed query → top-k → generate), `adapters/llm/gemini-provider.ts`,
    `adapters/rate-limit/rate-limiter.ts` (in-memory only), `adapters/http/router.ts`
    (`POST /chat` + `GET /health`, CORS/limits/errors), `config.ts`, `dev.ts`, `api/index.ts`
    + `vercel.json` (bundles the sql.js WASM), `.env.example`.
  - **Ingestion** `apps/api/scripts/build-rag.ts` (`bun run build:rag`, needs `GEMINI_API_KEY`;
    `--empty` writes just the schema) → `apps/api/data/cv.sqlite` + `src/data/rag-db.ts`
    (base64 snapshot used at runtime). **Committed as an empty schema** — must be run with a key.
  - Deps: `sql.js` (+ `@types/sql.js`); Upstash removed (in-memory limiter only).
  - `apps/web`: `components/Chat.astro` island (browser `fetch` to `PUBLIC_API_URL`, client-side
    history, safe DOM, Enter-to-send), `chat` + `nav.chat` i18n (en/es), section in
    `pages/{index,es/index}.astro`, `env.d.ts` + `.env.example`.
  - Contract: `POST /chat` `{ messages, locale }` → `{ reply }`; errors
    `400/403/405/413/429/500/502`. Guardrails: answer only from retrieved excerpts, refuse
    off-topic, resist injection. Rate limit default 20/min per IP.
  - Model defaults set on 2026-10-16 (the old ones are retired for new projects):
    `GEMINI_MODEL=gemini-flash-latest` (alias), `GEMINI_EMBED_MODEL=gemini-embedding-001`
    (`text-embedding-004` is gone). Verified end-to-end with `bun run eval:chat`.
  - **Snapshot populated**: `bun run build:rag` wrote 56 chunks (28 en + 28 es) →
    `apps/api/data/cv.sqlite` + `apps/api/src/data/rag-db.ts` (no longer empty).
  - Docs: `ADR-0006` rewritten for RAG, `ADR-0004` marked superseded, `docs/architecture.md` updated.

## Done (continued)
- **PR #30** (`fix/vercel-api-routing`, merge `42c43e6`): API as its own Vercel project. The
  web calls `${PUBLIC_API_URL}/chat`, but the old single entry `apps/api/api/index.ts` only
  served `/api`, so those paths would 404 in production. Changed:
  - `apps/api/api/{chat,health}.ts` (one file per route; removed `api/index.ts`).
  - `apps/api/vercel.json`: `functions: {"api/*.ts"}` + `rewrites` mapping `/chat`→`/api/chat`
    and `/health`→`/api/health` (so `PUBLIC_API_URL` stays host-only, same as local dev).
  - Router strips a leading `/api` segment so both `/x` and `/api/x` work.
  - `docs/architecture.md` updated. Checks green (91 tests; smoke: `/health` and `/api/health`
    both 200).
- Vercel WASM fix (`fix/vercel-embed-sql-wasm`): the first production deploy 500'd
  (`FUNCTION_INVOCATION_FAILED`) on every request — `SqliteRagStore.open()` runs at startup and
  `require.resolve("sql.js/dist/sql-wasm.wasm")` failed because the hoisted wasm isn't bundled
  into the serverless function. Fix: embed the WASM as base64 (`scripts/embed-sql-wasm.ts` →
  `src/data/sql-wasm.ts`, `bun run build:wasm`; `sqlite-store.ts` decodes it into `wasmBinary`),
  so no filesystem resolution is needed. Dropped the fragile `includeFiles` from `vercel.json`.
  Reproduced + verified with an esbuild-bundled direct invocation under Node: `/health` 200,
  `/chat` 200 (grounded answer). All checks green (91 tests).

## Deploy status
- **PR #32** (`fix/api-local-chat-locales`, merge `5ac4917`): the API deploy at `a40ef40`
  still 500'd. Cause: Vercel leaves bare (node_modules) specifiers **external**, and
  `domain/chat.ts` imported `LOCALES` from the workspace package `@portfolio/content`
  (resolves to `.ts` source Node can't run). Fixed with a local `CHAT_LOCALES` + parity test.
- **PR #33** (`fix/api-vercel-esm-extensions`, merge `02e63ba`): after `5ac4917` the deploy still
  500'd. Real runtime error from Vercel logs: `ERR_MODULE_NOT_FOUND: Cannot find module
  '/var/task/apps/api/src/index' imported from /var/task/apps/api/api/health.js`. Vercel does
  **not** bundle Node functions — it transpiles each `.ts`→`.js` and runs them under Node ESM,
  which has no extensionless resolution. Fixed by adding explicit `.js` extensions to all 48
  relative imports across `apps/api/api` + `apps/api/src` (Bun/tsc map `.js`→`.ts`).
  Verified reproducing Vercel's pipeline: per-file transpile (`tsc`) + run emitted ESM under
  Node → `/health` 200, `/chat` 200; and `@vercel/nft` (with Vercel's TS-stripping) traces the
  whole `src/**` graph with no warnings. All checks green (92 tests). **Merged + deployed:**
  `GET https://slaveofthecode-api.vercel.app/health` → 200.
- CORS fix (human, Vercel dashboard, no code): after the API came up, the browser preflight for
  `/chat` failed (`No 'Access-Control-Allow-Origin'`), and `POST /chat` returned `403
  {"error":"forbidden_origin"}`. Cause: `ALLOWED_ORIGINS` on the **api** project was set to a
  value that did not include the web origin. Fixed by setting it to
  `https://slaveofthecode.vercel.app` (comma-separated host origins, no trailing slash, no `*`)
  and redeploying. Verified: preflight returns ACAO and the web chat calls succeed.
- **`fix/chat-truncation-and-markdown`** (PR #34, merge `3f40bc5`): two chat-quality fixes found
  after the chat went live:
  - **Truncated replies**: the default model (`gemini-flash-latest`) is a *thinking* model that
    counts reasoning tokens against `maxOutputTokens` (observed `thoughtsTokenCount: 478` of the
    600 budget → `finishReason: MAX_TOKENS`, answer cut mid-sentence). Fix:
    `gemini-provider.ts` now sends `generationConfig.thinkingConfig = { thinkingBudget: 0 }` and
    the default `maxOutputTokens` is 800. Verified against the real API: `finishReason: STOP`,
    full grounded answer.
  - **Markdown not rendered**: the bubble used `textContent`, so `**bold**`/bullets showed raw.
    Added `apps/web/src/lib/markdown.ts` — a dependency-free renderer that escapes HTML first
    (no injection), then renders fenced code, headings, nested ul/ol, bold, italic, inline code
    and http(s) links. `Chat.astro` renders assistant replies through it; global styles added.
  - Tests: `apps/web/test/markdown.test.ts` (10) + a `thinkingConfig` assertion in
    `apps/api/test/gemini-provider.test.ts`. All checks green (103 tests).

- **`feat/chat-launcher` (this branch)**: the chat was only reachable by scrolling to the bottom
  `#chat` section (or the "Ask AI" nav link), which felt unfriendly. Turned it into a floating
  widget:
  - `Chat.astro` is now a **launcher** (fixed pill, bottom-right, `bg-accent`) + a **panel**
    (fixed card, `role="dialog"`, header with a close button, scrollable messages, the same form).
    Open/close via `data-chat-toggle` (launcher), `data-chat-open` (triggers), the close button or
    Escape; the launcher sets `aria-expanded`/`aria-controls`. Panel hidden with CSS
    (`[data-chat-panel]` → `display:none`, `.is-open` → `flex`) instead of the `hidden` attribute
    (which Tailwind's display utilities would override).
  - Header nav "Ask AI" now opens the widget (`data-chat-open` button; desktop + mobile) instead
    of jumping to an anchor, and closes the mobile menu on click.
  - Removed the inline `<Section id="chat">` from both pages (the widget is the only chat now).
  - `Icon.astro` gains a `close` icon; `BackToTop` moved to `bottom-20` so it stacks above the
    launcher instead of overlapping it.
  - i18n: `chat.launcher` + `chat.close` (en/es parity enforced by the `Strings` type).
  - All checks green (103 tests); build verified (launcher/panel present, old `#chat` section gone,
    `[data-chat-panel]` CSS emitted).
  - **Follow-up (same branch)**: chat look & feel + sizing refinements:
    - **Greeting**: a static first assistant bubble (`chat.greeting`, e.g. "¿Querés preguntarme
      algo? 🤖"); not part of the API history.
    - **Avatars / first person**: the chat reads as Gustavo answering — assistant bubbles show the
      profile photo (`profile.avatar`) or an initials monogram (`initials(name)`) and are labelled
      with his name; the visitor bubble shows a generic person icon. `Chat.astro` takes
      `name`/`avatar` props (passed from both pages).
    - **Bigger input**: taller textarea (`min-h-11`) that auto-grows up to 10rem, larger send
      button; desktop panel widened to `sm:w-[30rem]`; placeholder reworded to the second person
      (`chat.placeholder`).
    - **Resizable panel**: a **custom top-left grip** (`[data-chat-resize]`, `cursor-nwse-resize`,
      desktop only) drags the panel from its top-left corner — the native CSS `resize` handle only
      sits bottom-right, which would be the wrong corner since the panel is anchored
      `right`/`bottom` and grows up-left. The grip uses pointer capture (clamped to
      `sm:min-w-[24rem]`/`sm:min-h-[18rem]` and `sm:max-w-[min(92vw,48rem)]`/`sm:max-h-[min(80vh,44rem)]`).
    - **Mobile**: the panel is a **bottom sheet** (`inset-x-0 bottom-0`, `rounded-t-card`,
      content-based height up to `max-h-[85svh]`, `env(safe-area-inset-bottom)` padding) instead of
      a floating card that covered almost the whole screen. While the panel is open the launcher
      pill is hidden (`[data-chat-panel].is-open ~ [data-chat-toggle]` → `display:none`) so it no
      longer overlaps the sheet.
    - `BackToTop` moved to the **bottom-left** (`bottom-6 left-4`) so it never collides with the
      launcher/panel. `Icon.astro`: added `close`; the temporary `robot` icon was removed.
    - **First-person system prompt** (`system-prompt.ts`): the persona now IS Gustavo ("You are
      Gustavo Lopez… ALWAYS reply in the FIRST PERSON"); added a STYLE EXAMPLE and a trailing
      reminder after the excerpts. Verified against the real API (en + es → "I have…"/"Tengo…").
      Note: the local `dev.ts` server had to be restarted because a stale instance kept the port
      (its process title is `bun dev.ts`, so `pkill -f 'apps/api/dev.ts'` missed it) — the prompt
      itself was never the problem.
    - Tests: 104 green (`system-prompt.test.ts` gained a first-person assertion).

## Done (continued)
- **PR #35** (`feat/chat-launcher`, merge `8984e6c`) + **PR #36** (merge `39e1756`):
  floating chat launcher + first-person replies, then CTA rename + contact links.
  - Widget: launcher pill + panel (`role="dialog"`), header "Ask AI" opens it, no `#chat`
    section. Greeting bubble, Gustavo avatars, resizable desktop panel, mobile bottom sheet.
  - CTA: `nav.chat` / `chat.launcher` → **"Ask me anything"** / **"Preguntame lo que quieras"**.
  - **Restored `profile.links`** (Portfolio / GitHub / LinkedIn) from historical data
    (`013e4db`); ingest had blanked them because `resume.txt` has labels but no URLs.
  - RAG profile chunk includes `Links: …`; snapshot 56 chunks. 104 tests.
- **PR #37** (`chore/readme-gif`, merge `99d03a2`): daily README GIF update.

## Done (continued)
- **`feat/resume-pdf-download` (P2, merged as PR #40):** let visitors download
  the CV. Human decision: serve a **committed public copy** of the original PDF (no PDF
  generation from content); AGENTS.md rule 10 updated accordingly.
  - `apps/web/public/resume.pdf` — byte-for-byte copy of `content-source/resume.pdf`;
    `packages/content/scripts/extract-resume.ts` now refreshes it on every `bun run ingest`
    (same pattern as `portrait.png`).
  - `Profile` hero gains a visible **"Download CV" / "Descargar CV"** accent button with a new
    `pdf` icon (`Icon.astro`) → `/resume.pdf` with `download="<First>_<Last>_resume.pdf"` from
    `src/lib/resume.ts` `resumeFilename(profile.name)` (unicode-safe; empty → `resume.pdf`).
  - i18n: `cv.download` (en/es parity kept). Tests: `apps/web/test/resume.test.ts` (5).

## Done (continued)
- **PR #40** (`feat/resume-pdf-download`, merge `26260ad`): P2 download the resume as PDF.
  Committed public copy `apps/web/public/resume.pdf` (policy decision, AGENTS.md rule 10
  updated), "Download CV" button in the hero, `bun run ingest` refreshes the copy, download
  filename `<First>_<Last>_resume.pdf` (`src/lib/resume.ts`). 109 tests green at merge.

- **`feat/chat-cost-cap` (P0, committed locally; PR pending):** hard, documented ceilings so
  nobody can drive unnecessary Gemini spend. Human decision: **no external storage/service** —
  in-memory limits + code caps, with the Google Cloud budget (pay-as-you-go, **USD 5 cap +
  alerts**, already configured by the human) as the hard ceiling. Documented in
  `docs/architecture.md` → "Chat cost caps".
  - **Order of guards, all before any Gemini call** (blocked = 0 spend): 413 body >16 KB →
    400 schema (12 msgs × 2000 chars) → 403 origin → **429 per-IP** (`RATE_LIMIT_MAX`
    default **10**/min) → **429 global daily** (`RATE_LIMIT_DAILY_MAX` default **200** per
    UTC day; checked after the per-IP guard so one abusive IP cannot burn everyone's budget)
    → generate with `maxOutputTokens` **hard-clamped to 800** + `thinkingBudget: 0`.
  - New `InMemoryDailyLimiter` (UTC-midnight window); `dailyLimiter` added to `HandlerDeps`.
    Chat UI distinguishes `daily_limit_reached` → new `chat.rateLimitedDay` string (en/es).
  - Tests: daily limiter (3), config defaults/overrides (3), router 429-daily-without-LLM-call
    + blocked-IP-does-not-burn-daily-budget (2), token clamp (1) → **118 green**.
  - `.env.example` documents the three `RATE_*` vars (optional overrides).
  - `GEMINI_API_KEY` **rotated** (human, 2026-10-18) after the earlier exposure; the old key
    is dead. Only optional extras remain: Vercel WAF rule on `/api/chat`, Turnstile.

## Done (continued)
- **PR #41** (`feat/chat-cost-cap`, merge `4f0526d`): P0 chat cost caps — merged into `main`.
  All guards before any Gemini call (413/400/403/429 per-IP/429 daily → 800 token clamp).
  `InMemoryDailyLimiter` (UTC-midnight), `dailyLimiter` in `HandlerDeps`, `chat.rateLimitedDay`
  i18n. 118 tests green. `GEMINI_API_KEY` rotated by human (2026-10-18).

- **PR #42** (`feat/chat-retrieval-profile`, merge `5f1696c`): always-ground the profile
  chunk so contact questions are answered. Contact questions
  ("Can I send you an email?", "what is your email?", "how can I contact you?") returned
  "I don't have my email address listed in the current context of my CV" because the
  `en:profile` chunk (name, location, email, phone, links) ranked **10th–19th** on
  contact-related queries — outside the `retrieveK: 6` window — so the system prompt
  never carried the contact data. Fix:
  - `RagStore` gains `getChunk(id)` (`SqliteRagStore` + `FakeStore`).
  - `answerQuestion` always prepends the `profile` chunk to the retrieved hits (when
    not already present), independent of vector ranking.
  - Verified live: "Can I send you an email?" → "Yes, absolutely! You can reach me at
    gml.gustavoml@gmail.com"; Spanish and off-topic/injection cases still correct.
  - Tests: +2 eval (profile always grounded, no duplicate) +2 sqlite (`getChunk`) → **122 green**.
  - `docs/architecture.md` updated (profile grounding guarantee).

- **UI (violet-accent) — rolled back:** attempted a violet-accent UI refresh (tokens,
  component hovers, brand-colored icons). Human reviewed and preferred the original
  grayscale look; all web changes reverted (`git restore apps/web/...`). The
  `feat/ui-grayscale-backup` branch still holds the abandoned work if needed later.

- **`feat/grayscale-ui` (this branch):** grayscale-only UI refresh, tokens only (no
  component colors). Pure neutral ramp `--gray-50..950` in `tokens.css`. Extremes:
  `--app-bg` is pure black `#000000` in dark / pure white `#ffffff` in light; `--app-fg`
  is `#fafafa` / `#0a0a0a`.
  - New role tokens: `--app-hover` (uniform hover fill), `--app-subtle` (fainter meta
    text), `--app-header` (header, deliberately **not** the extreme bg; `#0f0f0f` /
    `#fbfbfb`) and `--app-chat` (chat panel darker than a surface but a touch lighter
    than the page bg: `#0d0d0d` / `#f7f7f7`). Mapped in `global.css` to `bg-hover`,
    `text-subtle`, `bg-header`, `bg-chat`.
  - Applied: header `bg-bg/80` → `bg-header/80`; chat panel `bg-surface` → `bg-chat`;
    Experience + Skills row hover gradient → uniform `hover:bg-hover`; Experience dates
    `text-subtle` → `text-muted` (more weight); Download CV button `bg-accent` (loud) →
    `border + bg-surface + text-fg` (soft); Certifications name is no longer a link —
    a separate `Validate`/`Validar` link (`t.certifications.validate`) points at the
    credential URL.
  - 122 tests green; build emits `.bg-header`, `.bg-chat`, `.hover:bg-hover`,
    `.text-subtle`. Process change: STATUS.md edits now ride in the feature branch
    (see rule note below).

## Done (continued)
- **`chore/resume-update-2026-11` (this branch):** refreshed the CV from the new
  `content-source/resume.pdf` (8 pages) with `bun run ingest`. Rebuilt `data/en` (14 jobs,
  7 skill groups, 1 education, 2 certifications, 2 languages), refreshed the committed public
  `apps/web/public/resume.pdf` (photo unchanged at 108×108), and kept `now.json` untouched by
  the ingest.
  - **Ingest bug fixes:** `extract-resume.ts` writes the public PDF copy immediately after
    reading it, because unpdf detaches the buffer and left `apps/web/public/resume.pdf` at 0
    bytes; `ingest-resume.ts` now recognizes `●`-style bullets (plus ○/▫/∙), treats `…:`
    project subtitles as `summary` even after bullets, appends wrapped tech-list lines (so
    `WPF / WCF` stays together) and ignores the PDF note `(see certifications)` instead of
    creating a fake certification.
  - Content: new profile summary; Nybble role → Senior Full-Stack Developer; rewritten
    project-based summaries/highlights for the recent roles and updated tech lists. `data/es`
    experience is synced with `data/en` (it is an English draft) and the profile summary was
    translated to Spanish.
  - **Experience projects:** new optional `experience[].projects[]` (`{ name, highlights }`).
    The parser turns PDF subtitle lines ending in `:` into project groups and assigns the
    following bullets to each one, so Nybble now shows its two projects separately (Corporate
    Financial & Stock Management Platform / Enterprise Life Settlements & Policy Servicing
    Backend) with their own characteristics. Roles without subtitles keep top-level highlights.
    `Experience.astro` renders each project as a labelled sub-block; RAG chunks include them.
    Project sub-blocks use a subtle `bg-surface` card with border + padding so they read as
    distinct from the company/role header.
  - Certifications: the PDF's only certification hyperlink sits on `(see certifications)` and
    points to the **Microsoft Learn transcript**; replaced the stale Credly URL in
    `data/{en,es}/certifications.json` so the **Validate** link matches the PDF.
  - `now.json` (en/es) reflects progress 21 / `updatedAt` 2026-11-02; RAG was rebuilt after it.
  - Rebuilt the RAG snapshot (`bun run --filter @portfolio/api build:rag`): 56 chunks →
    `apps/api/data/cv.sqlite` + `apps/api/src/data/rag-db.ts`.
  - Checks green: lint, typecheck, **122 tests**, build, check:boundaries.

## Done (continued)
- **`feat/json-single-source` (this branch):** replaced the PDF ingest and the en/es
  locale split with one hand-maintained `packages/content/data/cv.json` (ADR-0007).
  The site and the chat are English-only.
  - **Content:** `getContent()`/`parseContent()` read the committed JSON directly;
    `LOCALES`, `data/en`, `data/es`, ingest scripts, parity tests and `unpdf` removed.
  - **Web:** static UI strings in `src/lib/strings.ts`; removed `src/i18n`, `/es/`
    and `LanguageSwitcher`; canonical `/`, `og:locale=en_US`, `/es` → `/` redirect;
    dates always formatted in English.
  - **PDFs:** `pdf-lib` (pure TypeScript, no native binaries) +
    `apps/web/scripts/generate-cv-pdfs.ts` run before `astro build` and produce
    `public/cv.pdf` and `public/cv-ats.pdf` from the same JSON. The hero links both;
    download names come from `resumeFilename(name, variant)`. `public/resume.pdf` gone.
  - **API:** `POST /chat` accepts only `{ messages }`; RAG chunks have unprefixed ids
    and no locale column; the prompt always answers in English. The committed snapshot
    was migrated from the existing 28 EN embeddings (no `GEMINI_API_KEY` needed).
  - Checks green: lint (after `biome format`), typecheck, **120 tests**, build,
    check:boundaries. Built HTML contains only `/cv.pdf` + `/cv-ats.pdf` and `lang="en"`.

## Done (continued)
- **`feat/json-single-source` follow-up (this branch):** enriched the same JSON source with
  personal projects and a public absolute avatar (user-approved plan).
  - **Content:** new `personalProjects[]` schema/array (3 user-approved projects with repo,
    live URL, tech and LinkedIn thumbnail), `profile.avatar` must be an absolute URL, and
    `now[]` gained `pdfDescription` + optional `academyUrl`. The PDF "What I'm working on now"
    block is intentionally reduced to courses only; web cards keep the richer data.
  - **Web:** new `PersonalProjects.astro` section after "What I'm working on now" (`#projects`,
    heading "Personal Projects") and a nav link labelled "Projects". UI strings live in
    `src/lib/strings.ts`.
  - **PDFs:** both generated PDFs now include a "Personal Projects" section; the designed one
    embeds the portrait from `profile.avatar` (fetched at build time, with local fallback), the
    ATS one stays text-only. `public/cv.pdf` and `public/cv-ats.pdf` were regenerated by the build.
  - **API:** `buildChunks` adds one `personal-project:${id}` chunk per project; the human
    regenerated the committed RAG snapshot (31 chunks, including the three projects).
  - Checks green: lint, typecheck, **126 tests**, build, check:boundaries. Built HTML contains
    the projects section, absolute avatar URL, LinkedIn thumbnails and both PDF links.

## Done (continued)
- **`feat/web-accordion-projects-pdf-design` (this branch, from `feat/json-single-source` per user):**
  web/desktop polish and a distinct designed PDF.
  - **Web:** every titled section is now a native `<details open>` accordion; clicking the title
    collapses/expands it, with a rotating chevron and an English screen-reader hint.
  - **Web:** `PersonalProjects.astro` is now a vertical list with a two-column row on desktop
    (thumbnail left, name/description/tech/links right) and a stacked layout on mobile.
  - **Web:** `main`, header and footer use a 1104px container on desktop, 24px narrower on each
    side than `max-w-6xl` but still wider than the old layout.
  - **PDF:** the designed variant was briefly restyled, then reverted at the user's request; it
    keeps the earlier simple layout with portrait. Both variants now use unwrapped,
    tracking-free URLs and a labelled progress line.
  - Checks green: lint, typecheck, **127 tests**, build, check:boundaries.

## Done (continued)
- **`feat/web-accordion-projects-pdf-design` follow-up (this branch):** hero/layout polish.
  - The profile summary now spans the full content width (removed `max-w-prose`).
  - The shared container was reduced to 1104px (24px per side) across `main`, header and footer.
  - Hero profile links are icon-only with accessible labels; both download buttons sit in the
    same right-aligned row as those icons.
  - The top nav menu uses a slightly larger gap between options.
  - Checks green: lint, typecheck, **127 tests**, build, check:boundaries.

## Done (continued)
- **ATS validation fixes (this branch):** applied from the human's ATS check.
  - The designed PDF renderer was reverted to the pre-redesign layout; the new decorative
    header/panel/footer format was rejected by the human.
  - Both PDFs now print URLs without query/hash tracking params and draw them as one unwrapped
    line, so the Microsoft validation URL is no longer split into broken strings. JSON unchanged.
  - The "What I'm working on now" progress is labelled (`Progress: 21%`) in both variants instead
    of appearing as an orphan percentage.
  - Checks green: lint, typecheck, **127 tests**, build, check:boundaries.

## Done (continued)
- **Now section parity (this branch):** fixed the web/PDF mismatch reported by the human.
  - Both PDFs now print every `now[]` item from `cv.json`, not just the AWS course; the Chrome
    bookmark extension appears in the designed and ATS variants too.
  - Each item keeps the reduced PDF fields: title, `pdfDescription`, labelled progress and an
    optional tracking-free academy URL. The web cards stay richer.
  - PDF tests now assert all `content.now` titles/descriptions/progress in both modes.
  - Checks green: lint, typecheck, **127 tests**, build, check:boundaries.

## Done (continued)
- **PR #77 opened** for `feat/web-accordion-projects-pdf-design`:
  https://github.com/slaveofthecode/slaveofthecode/pull/77 (base `main`, assignee @me). The human
  committed/pushed the branch; the agent only created the PR and did not merge it.
- **PR workflow correction (this branch):** `docs/workflows/open-pr.md` now requires the final
  STATUS.md update and human commit/push before `gh pr create`, so STATUS.md never trails the PR.

## Done (continued)
- **`feat/skills-table-now-title-conditional-nav` (this branch, from an up-to-date `main`):** UI/UX
  and data visibility work.
  - Skills now render as a semantic two-column table (`Category` / `Technologies`) instead of cards.
  - The "What I'm working on now" title became "What I'm working on" in the web section and both
    PDFs; the JSON key stays `now` and the nav label stays `Now`.
  - Every CV collection is optional in `contentSchema` and defaults to `[]`. Empty/missing sections
    disappear from the page, both PDFs and the top nav; chat remains a permanent nav item.
  - Added `src/lib/sections.ts` plus tests for section visibility, schema defaults and PDF omission.
  - PDF/RAG/web tests now use local fixtures for now/projects, so they still exercise those paths
    when the committed JSON has those collections empty; PDFs regenerated from the current JSON.
  - The human's uncommitted `cv.json` data edits were preserved and normalized with `format:data`.
  - Checks green: lint, typecheck, **129 tests**, build, check:boundaries.
  - `bun run dev` now runs `bun run lint` before the workspace dev servers, so formatting/lint
    regressions fail fast instead of surfacing right before a PR.
- **`feat/skills-table-centered-alignment` (this branch, from updated `main`):** Skills table header
  cells and Category data cells are centered horizontally and vertically.
  - CV sections now use a minimalist horizontal button row; exactly one panel opens at a time and all
    panels are closed on first load. Header nav links open and scroll to the matching panel.
  - Tab buttons fill the full row, use `[LABEL]` text and show no grey bottom line when closed; the
    footer stays at the viewport bottom while every tab is closed.
  - Profile account links now sit beside the name, with `CV` / `ATS CV` downloads on the next line
    using the SVG Repo 521613 download icon by Konstantin Filatov (CC Attribution, credited in footer).
  - Profile account icon buttons and download buttons are right-aligned; the `now` heading is now
    `Working on` without its icon, and the `projects` heading is `Projects`.
  - Profile actions reach the far right and account icon buttons have no border. The top header no
    longer shows section links on laptop; once sticky it reveals account icons and CV downloads there.
  - Header chat trigger is icon-only; profile headline and location share the download row; section
    tabs and nav links now use `/<section>` URLs with Vercel rewrites and browser history support.
  - Skills category column is right-aligned; the profile header puts the headline directly under the
    name, then email/location/phone on one line with downloads on the right.

## Done (continued)
- **PR #79 is merged into `main`** (`c9ba2ed`): CV UI layout, clean `/<section>` URLs and the
  centered Skills category. No agent merge was performed.
- **`feat/web-typography-density` was discarded after human review**: the fonts/colors/spacing
  experiment was rolled back to `origin/main`, `@fontsource/chakra-petch` restored and no commit,
  push or PR was made.
- **`feat/summary-markdown-rendering` (this branch, from updated `main`):**
  - `profile.summary` now supports Markdown in the web and both PDFs: bold, italic (`*` and `_`),
    inline code, hard line breaks and lists.
  - Web uses the existing escaped `renderMarkdown` renderer plus global `.summary-markdown` styles.
  - PDFs use styled `pdf-lib` runs (Helvetica, Oblique, Courier) so syntax markers are not printed.
  - The human-provided summary was applied; subsequent live edits to its Markdown markers were
    preserved and normalized with `format:data`. A stray literal `markdown ` prefix was removed.
  - The human's uncommitted `astro.config.mjs` `devToolbar.enabled = false` was preserved.
  - PDFs regenerated; checks green: lint, typecheck, **133 tests**, build, check:boundaries.
- **Header/footer/profile tweaks on the same uncommitted branch (human chose to keep them here):**
  - CV and ATS downloads are back in the sticky site header on `sm+`, immediately before the chat
    button with an extra `sm:mr-3` gap; they were removed from the profile header.
  - Account icons remain in the scroll-only `data-sticky-actions` group; their gap was reduced to
    `gap-px` there and to `gap-0.5` in the profile header.
  - Footer no longer renders the Portfolio/LinkedIn/GitHub icon list; the "Built with heart" repo
    link and the download-icon attribution stay.
  - Profile email and location links stack directly under the account icons, one per line; the
    phone link was removed from the web profile only (the value stays in `cv.json` and both PDFs).
  - The profile headline lives in the same column as the name with `mt-0`, directly beneath it.
  - The summary section top margin increased from `mt-6` to `mt-12`.
  - The Skills "Technologies" header is left-aligned again; "Category" stays right-aligned.
  - Experience rows no longer change their background on hover; they now use a transparent border
    with `hover:border-accent`, matching Personal Projects rows (white-ish in dark theme).
  - The open chat panel uses `sm:bottom-4`, the same 1rem inset as `sm:right-4`; mobile stays a
    full-width bottom sheet (`bottom-0`).
  - PDFs regenerated after the latest CV JSON edit; checks still green: lint, typecheck,
    **133 tests**, build, check:boundaries.

## Done (continued)
- **`feat/profile-highlights-default-experience` (this branch, from updated `main` `7c69090`):**
  - `profile.yearsOfExperience` (`+15 years`) and `profile.englishLevel` (`B1/B2`) are now validated
    fields in `packages/content`; `cv.json` and `cv.example.json` were updated.
  - The human's uncommitted CV edits were preserved: expanded summary text, project names
    "Security Products" and "Universal Music Group (UMG)", and the new Portfolio personal project.
  - The first two summary lines are composed from those fields by `profileSummary()`, so the web
    and both PDFs keep the same Markdown look without duplicating CV facts. `plainProfileSummary()`
    feeds the meta description without Markdown markers.
  - The RAG profile chunk also includes both new fields; regenerating `cv.sqlite` with
    `bun run --filter @portfolio/api build:rag` is still required before redeploying the API.
  - Experience is the default section, rendered open server-side and synced to `/experience` with
    `replaceState` on load. Section tabs and links keep the URL in sync; clicking the active tab no
    longer collapses the view.
  - The sticky header identity and the main profile photo/name/headline now link to `/experience`,
    so "home" lands on the open Experience panel.
  - Scrolled header identity shows `+15 years` and `B1/B2` as separated, high-contrast badges.
  - Both PDFs regenerated; checks green: lint, typecheck, **138 tests**, build, check:boundaries.

## Done (continued)
- **Project thumbnails (this branch):** all five `personalProjects[].thumbnailUrl` values in
  `packages/content/data/cv.json` now point to root-relative public assets
  (`/images/projects/thumbnail__*.png`), so they resolve identically across deployed base
  URLs. Astro serves `apps/web/public/` from `/`, so the URL must not include `apps/web/public`.
  The existing `assetUrlSchema` already accepts root-relative paths; no schema change was needed.
  `format:data` normalized the human's uncommitted JSON edits, and the build regenerated both PDFs.
  Checks green: lint, typecheck, **139 tests**, build, check:boundaries. Built HTML contains all
  five paths and `dist/images/projects/` includes the five PNGs.
- **Project thumbnail sizing/hover (this branch):** `PersonalProjects.astro` now renders every
  thumbnail in the same responsive `aspect-4/3` frame (capped at 22rem on mobile, 14rem at `sm`,
  18rem at `lg`) instead of stretching to each card's text height. `object-contain` keeps the whole
  image visible inside the frame (no cropping); on hover the frame itself scales 105% on mobile and
  110% on `sm+` (`cursor-zoom-in`, 300ms, disabled under `prefers-reduced-motion`), with no layout
  shift or click interaction. Checks green: lint, typecheck, **139 tests**, build, check:boundaries;
  built HTML has five identical wrappers and the emitted CSS includes the aspect-ratio,
  object-fit:contain and hover scale rules.
- **Editor save formatting (this branch):** added `.vscode/settings.json` +
  `.vscode/extensions.json` so Cursor/VS Code uses the `biomejs.biome` extension and the root
  `biome.json`. Format-on-save is off globally and on only for Biome-supported languages
  (JS/JSX/TS/TSX/JSON/JSONC/CSS); safe fixes and import sorting run on save. Other file types are
  left untouched. `docs/architecture.md` documents the setup. Checks green: lint, typecheck,
  **139 tests**, build, check:boundaries.
- **Certification cards (this branch):** `certificationSchema` gained optional `imageUrl`
  (root-relative asset path) and both `cv.json` entries point to their PNGs in
  `public/images/certifications/` (`Microsoft Certified Professional.png` and
  `Microsoft Specialist.png`, added by the human in `fb3baf4`). `Certifications.astro` is now a
  two-column grid of cards like `Now.astro`, with a shared `aspect-3/2` `object-contain` frame:
  greyscale by default, full color on image hover (no crop, no layout shift).
- **Sticky section menu (this branch):** the section tab row stays in the page flow and becomes
  sticky below the header once scrolled to it. The header publishes its measured height as
  `--app-header-height` (updated on scroll/resize/menu toggle), the tabs use it as `top` and the
  same `bg-bg` token as `body` (no blur), and `Section` uses a dynamic `scroll-margin-top` so
  anchors clear both bars even when the expanded header shows the extra facts. Checks green: lint,
  typecheck, **141 tests**, build, check:boundaries.
- **Chat panel contrast (this branch):** `--app-chat` now maps to `gray-200` in light and `gray-800`
  in dark, so the panel reads clearly against the body without leaving the grayscale system. Added
  `shadow-xl` and a `bg-surface` header for subtle depth. Checks green: lint, typecheck,
  **141 tests**, build, check:boundaries.
- **On-demand CV PDFs (`feat/on-demand-cv-pdf-download`):** the human's `cv.json` edit makes
  `profile.avatar` root-relative (`/images/profile/portrait.png`). `astro build` no longer runs a
  PDF generator; `apps/web/scripts/generate-cv-pdfs.ts` and both committed PDFs were removed.
  Header download buttons now call `downloadCvPdf` in `src/lib/download-cv.ts`, which dynamically
  imports the browser-safe renderer, fetches the portrait for `designed`, renders the bytes to a
  `Blob`, and caches the `Blob`/object URL per variant so repeat clicks reuse the same PDF. Added
  cache tests and relaxed the loader test to accept root-relative avatars. Checks green: lint,
  typecheck, **145 tests**, build, check:boundaries.
- **Open Graph portrait (`fix/og-image-portrait`):** `BaseLayout` now emits absolute `og:image`
  and `twitter:image` from `profile.avatar`, with `summary_large_image`, so shared links preview
  `/images/profile/portrait.png` instead of the first certificate image on the page. The built HTML
  was verified to contain the absolute portrait URL. Checks green: lint, typecheck, **145 tests**,
  build, check:boundaries.
- **Per-project experience tech (`feat/experience-tech-per-project`):** removed role-level `tech`
  from the schema, web, PDF and RAG; each experience project now owns its `tech` array. Nybble's two
  projects were split from their highlights: Meteor/Node.js/Blaze/MongoDB/GitHub Actions and
  Java/Spring Boot/Camunda/Azure OCR/AWS/Docker/EC2/Angular/Jira/GitHub/Maven/IntelliJ/Copilot/
  Cursor/Claude Code. Harriague and Dicicom got empty-name, tech-only projects; empty project names
  no longer render a heading. Checks green: lint, typecheck, **149 tests**, build, check:boundaries.
- **PDF language bars (`feat/pdf-output-format`):** added `proficiencyPercent` (integer 0–100) to
  `languages` in the schema and `cv.json` (Spanish 100, English 50). The designed PDF now draws a
  six-segment bar under each language with no marks or labels: 6/6 filled for Spanish and 3/6 for
  English. The same bar now renders in the web Languages section with theme tokens. ATS remains
  text-only. The new percentage is not part of RAG chunk text, but this branch
  also carries the earlier English-level/summary edits, so the committed RAG snapshot is stale and
  must be regenerated before merge. Checks green: lint, typecheck, **152 tests**, build, check:boundaries.
- **Vite dev optimizer guard:** pre-bundled `pdf-lib` and `zod` in `astro.config.mjs` so the CV
  download button's dynamic imports do not invalidate stale dependency URLs on first click.
- **Designed PDF project cards:** personal projects now render as padded cards with a bold name,
  italic description, muted tech line and underlined `Repository`/`Live demo` labels. Raw URLs are
  hidden in the designed variant only; ATS keeps `Repo: <url>` and `Live: <url>` unchanged.
  Checks green: lint, typecheck, **153 tests**, build, check:boundaries.
- **Designed PDF Now/Certifications styling:** Now items use a timeline rule with a continuous
  progress bar and an underlined `Academy` label (no kind/status row); certifications use a centered
  marker, bottom rule, italic issuer/date and an underlined `Validate` label inline with the name.
  Raw URLs are hidden in the designed variant only. The certification marker is centered on the
  text block rather than the full row. Checks green: lint, typecheck, **154 tests**, build, check:boundaries.
- **Designed PDF experience cards:** experience entries use the same padded-card language as projects
  with a left marker, bold company/dates header, italic role/summary, indented bullets and nested
  project blocks. ATS keeps its plain `Dates:` layout. Checks green: lint, typecheck, **155 tests**,
  build, check:boundaries.
- **Designed PDF skills table:** skills render as a two-column `CATEGORY` / `TECHNOLOGIES` table
  with a shaded header, horizontal row lines, right-aligned categories and wrapped technology cells;
  ATS keeps `Category: items`. Checks green: lint, typecheck, **156 tests**, build, check:boundaries.
- **Designed PDF header and spacing:** profile links render as underlined labeled links with URI
  annotations instead of raw URLs, while ATS keeps `Label: URL`. Section gaps around headings grew
  from 6pt to 9pt (~50%). Checks green: lint, typecheck, **157 tests**, build, check:boundaries.
- **Designed PDF section links:** `Validate`, `Academy`, `Repository` and `Live demo` now carry URI
  annotations with their source URLs; ATS keeps plain `Label: URL` lines. Checks green: lint,
  typecheck, **157 tests**, build, check:boundaries.
- **ATS-only PDF improvements (`feat/ats-pdf-format`)**: added `atsPhone` to the profile schema and
  CV, rendered only in the ATS header; experience started in or before `current year - 15` is
  collapsed into an `EARLIER EXPERIENCE` block with one compact line per company in ATS only.
  Checks green: lint, typecheck, **160 tests**, build, check:boundaries.
- **Workflow rule**: `docs/STATUS.md` must be updated with each change and included before every
  human push. `docs/workflows/open-pr.md` now verifies the final note instead of adding it late.

## Done (continued)
- **`feat/mobile-ui-improvements` (this branch, from up-to-date `main` `72e8fb7`):** mobile UI
  fixes reported by the human, iterated after review:
  - **Sticky header:** the original behavior/distribution is preserved (scroll-revealed identity,
    sticky social icons, theme, menu). The CV/ATS buttons are back on `sm+` immediately before the
    theme toggle (`hidden … sm:flex`, with `sm:mr-3`); on mobile they live only in the `Downloads`
    menu group (divider + label) and reuse the same `[data-cv-download]` handlers. The chat control
    is gone in every mode; the now-unused `nav.chat` string, `chat` icon and `[data-chat-open]`
    listeners were removed.
  - **Profile summary:** the hero stacks (`flex-col sm:flex-row`), contact/social blocks are
    left-aligned on mobile (`sm:items-end` on desktop), email/location wrap (`max-w-full break-all`).
    The summary sits in a borderless, background-free `About` block. On mobile every `<p>` is
    larger, full-contrast (`text-fg`) and generously spaced; the `Working on` list keeps a small
    left indent without a bullet. Desktop keeps the old muted bare full-width summary.
  - **No section on mobile load:** `sectionFromUrl()` keeps the default Experience panel on
    desktop but returns `""` on a mobile root URL, so only the profile is visible on first load.
    Explicit `/<section>` deep links still open that section on any width.
  - **Section tabs:** seven `flex-1 basis-0` tabs overlapped on narrow screens. The sticky row is
    now `overflow-x-auto` with `shrink-0 whitespace-nowrap` tabs (equal flex cells restored at
    `sm`), plus `revealTab()` keeps the active tab scrolled into view when navigating by URL/menu.
  - **Chat launcher:** the floating bottom-right button is now a round icon-only control; its label
    stays in `aria-label`/`title` via `chat.launcher`, so it stays accessible without the pill text.
  - **Footer:** the GitHub repo icon is right-aligned on mobile too (`self-end sm:self-auto`).
  - New UI strings: `cv.about`, `cv.downloads`. Checks green: lint, typecheck, **160 tests**,
  build, check:boundaries. Built HTML/CSS contain the new utilities. Manual viewport review
  still pending with the human.

## Done (continued)
- **`feat/projects-last-commit` (this branch, from up-to-date `main` `31c9228`):**
  - `personalProjects[].lastCommit` is now required and validated as a real calendar date in
    `YYYY-MM-DD` format (new `isoDateOnlySchema` in `packages/content/src/schemas/common.ts`).
  - Six `lastCommit` dates were added to `cv.json` (the human replaced the initial placeholders
    with their own dates before this follow-up).
  - `PersonalProjects.astro` sorts projects by `lastCommit` descending (non-mutating
    `sortProjectsByLastCommit` in `apps/web/src/lib/projects.ts`) and shows
    `Last commit <date>` at the bottom-right of each card in a `<time>` element, using the new
    `t.projects.lastCommit` string and theme tokens only.
  - Follow-up: the visible date uses a full English month (`formatLongDate` in
    `apps/web/src/lib/dates.ts` → `November 24, 2026`); the JSON value and the machine-readable
    `<time datetime>` stay `YYYY-MM-DD`.
  - Style follow-up (human choice): each card shows only image, title, description and tech by
    default. The links + last-commit row is hidden behind a 300ms opacity/slide transition on
    hover and keyboard focus-within; on devices without hover (`@media (hover: none)`) it stays
    visible. Human chose `text-fg` (white in dark, black in light) over literal white for the
    bold last-commit value, which stays smaller than the title. Implemented with
    `data-project-card`/`data-project-details` selectors in `global.css` (no new colors).
  - Preview follow-up: the section shows the five newest projects; the rest stay `hidden` in the
    same list. A centered `See more` / `Show less` button reveals **five more per click**;
    `aria-expanded` (and the label/chevron) only flips to `Show less` once everything is visible,
    and that click resets to the first five. The pure next-count logic is
    `nextVisibleProjectCount` (`apps/web/src/lib/projects.ts`) with tests; the button uses no JS
    framework and keeps `aria-controls`/theme tokens.
  - Human-reported fix: the label/chevron never changed because Tailwind's `aria-expanded:`
    variant targets the element carrying the attribute, not its children; the button now uses
    `group` + `group-aria-expanded:` so `See more` → `Show less` and the chevron flips when every
    project is visible. The reset click also scrolls smoothly to `#projects` (`behavior: "auto"`
    under `prefers-reduced-motion`). Proposal for `docs/learnings.md`: remember the `group-`
    prefix for ARIA variants on descendants.
  - RAG chunk text is unchanged, so the committed snapshot does not need regeneration for this
    field alone. Checks green: lint, typecheck, **170 tests**, build, check:boundaries; the built
    toggle was simulated with 12 cards (5 → 10 → 12 → 5) and with the real 6 (6 → 5 + one smooth
    scroll), and the generated CSS contains the `group-aria-expanded` rules.

## Done (continued)
- **`feat/ui-pdf-polish` (this branch, from up-to-date `main` `a197bd2`):**
  - The Portfolio link is hidden in the web UI only. New `isSameOrigin` helper in
    `apps/web/src/lib/links.ts` lets both `Profile.astro` and `Header.astro` skip links whose origin
    matches `Astro.site`; both PDFs still render every `profile.links` entry. Built HTML has no
    `<a href="https://slaveofthecode.vercel.app/">` or `aria-label="Portfolio"`.
  - The designed PDF's "Working on" block now prints the `now[].kind` label (e.g. `Course`) above
    each title. ATS output is unchanged.
  - The designed PDF's "Projects" block uses `sortProjectsByLastCommit` (same order as the web) and
    prints `Last commit: <full English month date>` on each card. ATS output is unchanged.
  - Follow-up (human review): the last-commit text shares the footer baseline with `Repository` and
    `Live demo`, is right-aligned inside the card, and only the date is bold (the label stays muted).
    A stream-level test checks the shared `y`, increasing `x`, and the bold date font.
  - New tests: `isSameOrigin` and designed-PDF ordering/date/footer. Checks green: lint, typecheck,
    **172 tests**, build, check:boundaries.
- **PR #96** (`feat/ui-pdf-polish`) was merged into `main` (`930fc48`). No agent merge was performed.

## Done (continued)
- **`feat/ats-pdf-summary` (this branch, from updated `main` `930fc48`):**
  - Human-provided `cv.json` edit: the summary now uses `Node.js`, `AI-Assisted Development` and
    `RAG`, drops `Astro`, and removes `Python` from the "Working on" line.
  - The ATS PDF now prints `now[].kind` (e.g. `Course`) above each title and
    `Last commit: <full English month date>` on each project, with the same label/date format as the
    web. ATS project order is unchanged.
  - New test checks ATS kind-before-title ordering and one formatted last-commit line per project.
  - The committed RAG snapshot was stale because the profile chunk includes the summary; it is
    regenerated in `chore/rag-sync` below.
  - Checks green: lint, typecheck, **173 tests**, build, check:boundaries.
- **`chore/rag-sync` (this branch, from updated `main` `3bca99d`):**
  - The generated SQLite snapshot now stores `cv_sha256`, `embedding_model` and `built_at` in a
    `meta` table; `build:rag` hashes the raw `packages/content/data/cv.json`.
  - New `check:rag-freshness` (CI step + root script) compares that hash, the configured embedding
    model and `apps/api/data/cv.sqlite` vs `apps/api/src/data/rag-db.ts` without needing a key.
  - New `sync-rag.yml` watches pushes to `main` touching `cv.json`; on drift it regenerates both
    artifacts with `GEMINI_API_KEY`, runs all checks and opens a PR for human review (no auto-merge).
  - Local dev now runs `sync:rag-local` before starting the API. It reuses the same checker and only
    calls `buildRagSnapshot()` when drift is detected; a missing local key warns and skips instead of
    blocking. The build logic was extracted so the CLI, CI workflow and local dev share one path.
  - The current snapshot was regenerated from the latest `cv.json`, covering the stale summary from
    PR #97 and the human's `location` update to Mendoza. `ADR-0006`, `ADR-0007` and
    `docs/architecture.md` describe the new flow.
  - Checks green: lint, typecheck, **183 tests**, build, check:boundaries, check:rag-freshness;
    `sync:rag-local` was also verified to skip when the snapshot is fresh.
- PR #98 merged into `main` (`5851712`). PR #99 changes only `cv.json` (Mendoza → Ushuaia), so
  CI's freshness check failed before any sync could run: the trigger watched only pushes to `main`.
- **`fix/rag-sync-pr-trigger` (this branch, from updated `main` `5851712`):**
  - `sync-rag.yml` now also runs on same-repo PRs that change `cv.json`. When stale, it rebuilds
    both artifacts, runs all checks, appends the STATUS log and pushes the generated commit to the
    PR branch; CI then re-runs on the new head. Fork PRs are reported but never pushed.
  - The post-merge trigger remains as a fallback and still opens/updates the review PR. Concurrency
    is per PR/ref instead of global, so PR refreshes and `main` fallbacks do not block each other.
  - `docs/architecture.md`, `ADR-0006` and `ADR-0007` describe the PR-time sync.
  - Checks green: lint, typecheck, **183 tests**, build, check:boundaries, check:rag-freshness.
    Workflow YAML parses cleanly; `actionlint` is not installed locally.
- PR #100 merged into `main` (`7f907b8`). PR #101 was closed after the maintainer re-applied the CV
  edit in PR #103; PR #102 fixed the missing-secret message and is merged.
- **`fix/rag-secret-preflight` (from updated `main` `7f907b8`):**
  - `gh secret list` returned no repository secrets; the failed run log showed `GEMINI_API_KEY: `
    empty, so the new PR trigger worked but the build could not embed.
  - `sync-rag.yml` now fails early with an explicit `::error::` annotation telling the human to add
    the repository secret before re-running, instead of a stack trace from `GeminiEmbeddings`.
  - Checks green: lint, typecheck, **183 tests**, build, check:boundaries, check:rag-freshness.
- PR #103 (`El Chaltén`) and PR #104 (name + `El Bolson`) merged into `main` (`ba501a1`);
  `sync-rag.yml` refreshed both RAG snapshots successfully, so the Actions secret is configured.
- **`test/rag-generation` (this branch, from updated `main` `ba501a1`):**
  - Human edit reverts `profile.name` to `Gustavo Lopez` and sets `location` to `Córdoba, Argentina`.
  - Only `packages/content/data/cv.json` changed; generated RAG artifacts are intentionally not
    regenerated in this test branch, so `check:rag-freshness` fails by design.
  - Checks green: lint, typecheck, **183 tests**, build, check:boundaries.
- **`feat/update-progres-28DEC26`:** course progress updated in `cv.json` and the "BPE Basic in
  Python" and "LangChain Test Models" personal projects added. Neither has a live demo, so
  `personalProjects[].productionUrl` is
  now optional (empty or missing); the web card and both PDFs omit the live link.

## Next steps
- **`test/rag-generation` (this branch):** human to commit and push this STATUS update, then ask for
  the PR. No agent commit, push or PR was made in this branch. CI is expected to show a stale RAG
  snapshot until the bot refresh runs on the PR.
- Keep the repository secret `GEMINI_API_KEY` configured (already proven by the successful sync
  commits for PR #103/#104). Optional repo variable `GEMINI_EMBED_MODEL` only if it differs from
  `gemini-embedding-001`. After merging a CV change, redeploy the API project.
- **`feat/mobile-ui-improvements` (this branch):** human to review the third iteration at
  320–390px (borderless About, icon-only chat, right-aligned footer GitHub, no header chat, downloads
  only in the menu) and the restored desktop sticky CV/ATS buttons; then commit/push and ask for the
  PR when ready.
- **`feat/ats-pdf-format` final branch note**: committed and pushed by the human from updated
  `main` after PR #87 was merged; the agent is preparing the PR per `docs/workflows/open-pr.md`.
  RAG snapshot is still stale from the previous CV edit, so regenerate it with `GEMINI_API_KEY`
  and include `apps/api/data/cv.sqlite` and `apps/api/src/data/rag-db.ts`.
- **`feat/pdf-output-format` final branch note**: PR #87 was created by the agent and merged by the
  human. Clear `apps/web/node_modules/.vite` once if a stale dev server still reports
  `Outdated Optimize Dep`.
- **PRs #76–#87 are merged into `main`** (`044282e`, `821f21d`, `bf91512`, `c9ba2ed`, `4fffa5d`,
  `56ff58c`, `0bc6237`, `f2123cb`, `ecb2410`, `696380b`, `ad5f04b`): single JSON source, web/PDF
  polish, Markdown summary, README GIF, on-demand CV PDFs, Open Graph portrait and per-project tech.
  No agent merge was performed.
- After a CV edit, run `bun run build` (web only; PDFs are generated on click) and
  `bun run --filter @portfolio/api build:rag` with `GEMINI_API_KEY` (fresh embeddings), then
  redeploy both Vercel projects. `check:rag-freshness` guards CI; `sync-rag.yml` pushes regenerated
  artifacts into same-repo PRs that change `cv.json`, with a post-merge PR as fallback.
- **Local backlog (NOT committed):** `docs/backlog.local.md` (gitignored). The old
  **P1 re-enable EN/ES** and **P3 PDF upload panel** items are obsolete under ADR-0007.
- **Process (from 2026-10-18):** the STATUS.md update for a change goes in that change's own
  branch, so it never lingers uncommitted without an owner. PR #42 is merged (`5f1696c`).
- **Human actions:** review, commit and push this branch, then ask for the PR after STATUS.md is
  already included. Optional later: Vercel WAF rule on `/api/chat`, Turnstile.
- Production is live: web `https://slaveofthecode.vercel.app/`, API
  `https://slaveofthecode-api.vercel.app/`. Vercel projects (from the same repo): **web** uses
  the root `vercel.json` (builds `apps/web`), **api** uses Root Directory `apps/api`. API env:
  `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-flash-latest`, `GEMINI_EMBED_MODEL=gemini-embedding-001`,
  `ALLOWED_ORIGINS=https://slaveofthecode.vercel.app`. Web env: `PUBLIC_API_URL` (host only).
- Roadmap per `docs/BOOTSTRAP.md` §12: (2) AI evals expansion; (3) theme variants; (4) AWS deploy +
  budget alarm; (5) replace PDF ingest — **done** by ADR-0007 (manual JSON source).

## Open decisions
- Data source and locales (ADR-0007): `packages/content/data/cv.json` is hand-maintained;
  there is no PDF ingest, no `data/es` and no translation parity. Web and chat are English-only.
- Contact data: location, phone, email and links in `cv.json` are intentionally public and
  must be shown in full (supersedes the earlier "phone/address never" rule).
- Certifications: `issuer` is optional; the **Validate** link comes from the CV JSON.
- Future backend: the plan is to move the backend to a separate FastAPI/Python service. The
  structure already supports it — `apps/web` ↔ `apps/api` only ever talk over HTTP and
  `packages/content` JSON is the shared contract — so `apps/api` can be replaced/removed without
  touching `apps/web`.

- Visual direction: keep the current identity as a base but with a refreshed look.
- Branding (PR-7, still current except wording): Chakra Petch + Space Mono; portrait from the
  old PDF. "Now" section is English-only ("What I'm working on") with a thinking icon.
- PR-11 language-switcher codes are obsolete: ADR-0007 removed the switcher and `/es/`.
- PR-8: human asked to combine the favicon/branding change with `feat/api-skeleton` in one PR
  (deliberate deviation from the one-feature-per-branch rule). The favicon is driven by the new
  optional `profile.avatar` content field rather than a filesystem check — the earlier
  `existsSync` approach broke because Astro bundles server code (wrong `import.meta.url`).

## Follow-ups / risks
- Privacy: contact data in `cv.json` (location, email, phone when present) is intentionally
  public. The human decided NOT to purge the historical PDF blob `98825db…` (it only exposes
  the job-hunting email). Git history is not rewritten.
- Ref cleanup: all merged v1 feature branches + `v1`/`v2` are deleted (refs only; `v2`'s branch
  protection was removed first). The `legacy/`/PDF objects stay reachable by SHA in history until
  GC. The `v1.0.0` tag/release is kept, and main's history still contains the v1 commits
  (`809a7ca`), so v1 is recoverable via `git checkout v1.0.0`.
- GIF workflow: it merges via PR using the built-in `GITHUB_TOKEN`; requires the repo setting
  `can_approve_pull_request_reviews: true` (set) and `contents: write` + `pull-requests: write`
  (declared in the workflow). The `rs-validation-pr` ruleset only allows **merge commits**, so the
  job must use `gh pr merge --merge`. It commits a new GIF roughly once per day.
- Hosting: two Vercel projects from the same repo (ADR-0006). The **web** project uses the root
  `vercel.json` (SINGLE source of its build config — no dashboard Build overrides) and builds
  `apps/web`. The **api** project uses Root Directory `apps/api` + `apps/api/vercel.json`.

## Automated RAG sync
<!-- rag-sync-log -->
- Automated RAG snapshot sync for cv.json commit `0acb1b972295f0037438a7dbcaaedba6265586ab` (workflow run 52417511967).
- Automated RAG snapshot sync for cv.json commit `d603a67eea7601e3d6c21c3a4cdf809401aa0336` (workflow run 49580506175).
- Automated RAG snapshot sync for cv.json commit `62993bf4d563ec74069915b7870c75510774378e` (workflow run 46876516891).
- Automated RAG snapshot sync for cv.json commit `eed31c4db09c04806baccf0abb990f6a52272d22` (workflow run 46448748806).
- Automated RAG snapshot sync for cv.json commit `ff649ab6392c7c2cf08c7b38995e83b7a7375dd8` (workflow run 45472045377).
- Automated RAG snapshot sync for cv.json commit `54e1c472126d3fecf9c901e8b20ee04f4077e447` (workflow run 45469838250).
- Automated RAG snapshot sync for cv.json commit `ac630a010292ab9ebb4ebdfcdc40e2a714ca0786` (workflow run 45469211422).
