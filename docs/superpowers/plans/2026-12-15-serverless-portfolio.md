# Serverless Portfolio on AWS Amplify Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deploy the existing Vite + React portfolio as a static site on a new AWS Amplify app, with per-entry content files and the chat backend moved to a Lambda.

**Architecture:** Content lives as one JSON file per event/project; a build script merges them into generated JSON that `src/lib/data.ts` re-exports, so the UI and the chat Lambda share one source. The chat endpoint is a streaming Lambda function URL that reads the OpenRouter key from Secrets Manager. Amplify serves `dist/`.

**Tech Stack:** Vite 5, React 18, TypeScript, Vitest, esbuild, AWS Lambda (Node 22, response streaming), Secrets Manager, Amplify Hosting, GitHub (`gh` CLI), AWS CLI.

**Spec:** `docs/superpowers/specs/2026-12-15-serverless-portfolio-design.md`

## Global Constraints

- New Amplify app named `aadhityaa-portfolio`, region `us-east-1`, account `471112802887`. Never modify apps `arachne-mvp-ui` (d25vzmuh9mxpmc) or `arachne-kiro-ui` (d6v75htgk2fjn).
- GitHub repo `aadhi0612/portfolio`, **private**.
- The OpenRouter key must never appear in the repo, in `dist/`, or in browser code.
- Existing exports of `src/lib/data.ts` (`profile, roles, stats, projects, categories, experience, skillGroups, events, education`) keep their names and shapes.
- Chat request contract unchanged: `POST {question: string, history: {role, content}[]}` -> SSE stream; history capped to last 6, each message <= 4000 chars.
- Archive import and GitHub project list are NOT in this plan (archive format unknown until it arrives).

## Review Focus

- Chat body that is huge, non-JSON, or has `history` as a non-array -> 400, never a crash or a model call.
- Request from an origin other than the Amplify domain/localhost -> no CORS allow header.
- Secret unreadable or OpenRouter down -> generic 502, no key or stack trace in the body.
- Content file with invalid JSON or a duplicate `id` -> build fails loudly naming the file.
- Refreshing a deep link (e.g. `/projects`) on Amplify -> serves the app, not a 404.
- Missing image file -> still shows the dashed placeholder (existing behavior must survive).

---

### Task 1: Secrets and repo hygiene

**Files:**
- Modify: `.gitignore`
- Move out: `.env`, `open-router-api-key` -> `~/.config/aadhityaa-portfolio/` (outside the project)

**Interfaces:**
- Produces: a git repo on branch `main` with no secrets tracked; `~/.config/aadhityaa-portfolio/openrouter.key` holding the key (mode 600) for Task 6.

- [ ] **Step 1:** Move `.env` and `open-router-api-key` to `~/.config/aadhityaa-portfolio/` (chmod 600). Extract the bare key value into `openrouter.key`. Do not print it.
- [ ] **Step 2:** Replace `.gitignore` with: `node_modules`, `dist`, `.env*`, `*.key`, `open-router-api-key`, `*.zip`, `lambda/chat/dist`, `src/content/*.generated.json`, `.DS_Store`.
- [ ] **Step 3:** `git init -b main`; `git status --short` and confirm none of `.env`, `open-router-api-key`, `dist/`, `node_modules/` are listed.
- [ ] **Step 4:** Grep the tree (excluding `node_modules`, `dist`) for `sk-or-`; Expected: no matches.
- [ ] **Step 5:** Commit: `chore: init repo, move secrets out of tree`.

### Task 2: Test tooling and content build script

**Files:**
- Create: `scripts/build-content.mjs`, `scripts/build-content.test.mjs`, `vitest.config.ts`
- Modify: `package.json`

**Interfaces:**
- Produces: `buildContent(rootDir: string): { events: object[]; projects: object[] }` exported from `scripts/build-content.mjs`. Reads `<rootDir>/src/content/events/*.json` and `<rootDir>/src/content/projects/*.json`, sorts by an integer `order` field (then filename), strips `order`, throws `Error` naming the file on invalid JSON, throws on duplicate `id`. Running the file as a script writes `src/content/events.generated.json` and `src/content/projects.generated.json`.
- npm scripts: `"test": "vitest run"`, `"prebuild"` and `"predev"`: `node scripts/build-content.mjs`.

- [ ] **Step 1:** Add dev deps `vitest`, `esbuild`.
- [ ] **Step 2:** Write failing tests in `build-content.test.mjs` using a temp dir fixture: `orders_by_order_field_then_filename`, `strips_order_field`, `throws_naming_file_on_invalid_json` (message contains the filename), `throws_on_duplicate_id`, `returns_empty_arrays_when_dirs_empty`.
- [ ] **Step 3:** Run `npx vitest run scripts`; Expected: FAIL (module missing).
- [ ] **Step 4:** Implement `buildContent` and the CLI entry (writes generated files only when run directly).
- [ ] **Step 5:** Run `npx vitest run scripts`; Expected: PASS.
- [ ] **Step 6:** Commit: `feat: content build script with tests`.

### Task 3: Split content into per-entry files

**Files:**
- Create: `scripts/migrate-content.mjs` (one-time, deleted after use), `src/content/events/*.json` (6), `src/content/projects/*.json` (10)
- Modify: `src/lib/data.ts` (the `projects` and `events` arrays only), `src/lib/data.test.ts` (create)

**Interfaces:**
- Consumes: `buildContent` from Task 2.
- Produces: `data.ts` still exports `projects: Project[]` and `events: Event[]`, now imported from `src/content/projects.generated.json` / `events.generated.json` (cast to the existing types). Each content file is `{ "order": n, ...original object }`, filename `<id>.json`.

- [ ] **Step 1:** Before changing anything, snapshot current arrays: write `src/lib/data.test.ts` test `content_matches_original_data` that compares `projects`/`events` against a frozen `src/lib/__fixtures__/original.json` captured from the current `data.ts` (via the migrate script's first run). Also `ids_unique` and `every_image_name_has_extension`.
- [ ] **Step 2:** `migrate-content.mjs` imports the current arrays via `tsx`, writes one file per entry with `order` = array index, and writes the fixture.
- [ ] **Step 3:** Edit `data.ts` to import the generated JSON and drop the inline arrays (keep the `Project`/`Event`/`Category` types in place).
- [ ] **Step 4:** Run `node scripts/build-content.mjs && npx vitest run && npx tsc --noEmit`; Expected: all PASS, no type errors.
- [ ] **Step 5:** Run `npm run build`; Expected: succeeds; `dist/` contains `index.html`.
- [ ] **Step 6:** Delete `scripts/migrate-content.mjs`. Commit: `refactor: per-entry content files`.

### Task 4: Chat Lambda handler

**Files:**
- Create: `lambda/chat/index.mjs`, `lambda/chat/logic.mjs`, `lambda/chat/logic.test.mjs`, `lambda/chat/build.mjs`
- Delete (in Task 5 once the client is switched): none yet; `server/` stays for local dev.

**Interfaces:**
- Consumes: `profile, projects, experience, skillGroups, events, education` from `src/lib/data.ts` (bundled by esbuild).
- Produces in `logic.mjs`:
  - `parseChatBody(raw: string | undefined): { ok: true; question: string; history: {role: "user"|"assistant"; content: string}[] } | { ok: false; status: 400; error: string }` (same filtering rules as `server/index.js`; raw body > 20_000 chars -> 400).
  - `createRateLimiter({ limit: number, windowMs: number, now?: () => number }): (key: string) => boolean` (true = allowed). Defaults used by the handler: 10 requests / 60_000 ms per source IP.
  - `corsHeaders(origin: string | undefined, allowed: string[]): Record<string,string>` (empty object when origin not allowed).
  - `buildSystemPrompt(data: object): string` (the exact instruction text from `server/index.js`).
- `index.mjs`: `export const handler = awslambda.streamifyResponse(async (event, responseStream) => ...)`. Reads key via `GetSecretValue` on secret id from env `OPENROUTER_SECRET_ID` (cached per container); allowed origins from env `ALLOWED_ORIGINS` (comma-separated); model `openrouter/free`, `stream: true`; handles `OPTIONS` preflight and `GET /health`.
- `build.mjs`: esbuild bundle to `lambda/chat/dist/index.mjs` (platform node, target node22, format esm) and zips to `lambda/chat/dist/chat.zip`.

- [ ] **Step 1:** Failing tests in `logic.test.mjs`: `parseChatBody_rejects_invalid_json`, `parseChatBody_rejects_missing_or_blank_question`, `parseChatBody_rejects_non_array_history_gracefully` (treated as empty history, not a crash), `parseChatBody_keeps_last_6_valid_messages_under_4000_chars`, `parseChatBody_rejects_oversized_body`, `rateLimiter_blocks_11th_request_in_window`, `rateLimiter_allows_again_after_window` (injected `now`), `rateLimiter_tracks_keys_independently`, `corsHeaders_empty_for_unlisted_origin`, `corsHeaders_echoes_listed_origin`.
- [ ] **Step 2:** Run `npx vitest run lambda`; Expected: FAIL.
- [ ] **Step 3:** Implement `logic.mjs`.
- [ ] **Step 4:** Run `npx vitest run lambda`; Expected: PASS.
- [ ] **Step 5:** Implement `index.mjs` (streams OpenRouter's SSE body through; on upstream failure before streaming returns 502 JSON `{error}` with no detail; on secret failure returns 502 too). Implement `build.mjs`.
- [ ] **Step 6:** Run `node lambda/chat/build.mjs`; Expected: `lambda/chat/dist/chat.zip` exists and the bundle contains the string `Aadhityaa SB` and no `sk-or-`.
- [ ] **Step 7:** Commit: `feat: streaming chat lambda`.

### Task 5: Client points at configurable chat URL

**Files:**
- Modify: `src/components/Terminal.tsx:88`, `vite.config.ts` (no change expected), create `src/vite-env.d.ts` entry if `import.meta.env` types are missing

**Interfaces:**
- Consumes: env `VITE_CHAT_URL` (full URL of the function URL). Default when unset: `/api/ask` (local dev proxy keeps working).

- [ ] **Step 1:** Replace the hard-coded `"/api/ask"` with `import.meta.env.VITE_CHAT_URL ?? "/api/ask"`.
- [ ] **Step 2:** `npx tsc --noEmit`; Expected: no errors.
- [ ] **Step 3:** Start `npm run dev` and `node --import tsx server/index.js` (needs the key exported from `~/.config/aadhityaa-portfolio/openrouter.key`), ask one question in the terminal widget; Expected: a streamed answer. Stop both.
- [ ] **Step 4:** Commit: `feat: configurable chat endpoint`.

### Task 6: Chat infrastructure on AWS

**Files:**
- Create: `infra/deploy-chat.sh`, `infra/README.md`

**Interfaces:**
- Consumes: `lambda/chat/dist/chat.zip` (Task 4), `~/.config/aadhityaa-portfolio/openrouter.key` (Task 1).
- Produces: secret `aadhityaa-portfolio/openrouter`; role `aadhityaa-portfolio-chat-role` (basic Lambda logging + `secretsmanager:GetSecretValue` on that one secret only); function `aadhityaa-portfolio-chat` (nodejs22.x, 256 MB, 60 s, env `OPENROUTER_SECRET_ID`, `ALLOWED_ORIGINS`); function URL with `AuthType NONE`, `InvokeMode RESPONSE_STREAM`, function-URL CORS matching `ALLOWED_ORIGINS`; reserved concurrency 5. Prints the function URL. The script is idempotent (create-or-update).

- [ ] **Step 1:** Write `deploy-chat.sh` with the above; `ALLOWED_ORIGINS` initially `http://localhost:5173`, updated in Task 7 once the Amplify domain is known.
- [ ] **Step 2:** Show the user the exact resource list the script will create and get a go-ahead (creates billable resources and a public URL).
- [ ] **Step 3:** Run it. Expected: prints `https://<id>.lambda-url.us-east-1.on.aws/`.
- [ ] **Step 4:** `curl <url>/health`; Expected: `{"status":"ok"}`. `curl -X POST <url> -d 'not json'`; Expected: 400. `curl -X POST <url> -H 'Origin: https://evil.example' -d '{"question":"hi"}'`; Expected: response without `access-control-allow-origin`.
- [ ] **Step 5:** Streaming check: `curl -N -X POST <url> -H 'Content-Type: application/json' -H 'Origin: http://localhost:5173' -d '{"question":"Who is Aadhityaa?"}'`; Expected: `data:` lines arrive incrementally.
- [ ] **Step 6:** Commit: `feat: chat lambda deploy script`.

### Task 7: Amplify app, first deploy, GitHub repo

**Files:**
- Create: `amplify.yml`, `infra/deploy-amplify.sh`, `public/_redirects`-style rewrite is NOT used; the SPA rewrite is set on the Amplify app.

**Interfaces:**
- Consumes: function URL from Task 6.
- Produces: Amplify app `aadhityaa-portfolio` with branch `main`, env var `VITE_CHAT_URL`, SPA custom rule `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp|mp4|pdf)$)([^.]+$)/>` -> `/index.html` (200); live URL `https://main.<appId>.amplifyapp.com`.

- [ ] **Step 1:** `amplify.yml`: preBuild `npm ci`; build `npm run build`; artifacts baseDirectory `dist`, files `**/*`; cache `node_modules/**`.
- [ ] **Step 2:** Create the GitHub repo: `gh repo create aadhi0612/portfolio --private --source . --push` (confirm `gh auth status` first; if not logged in, ask the user to run `! gh auth login`).
- [ ] **Step 3:** `aws amplify create-app --name aadhityaa-portfolio --platform WEB --custom-rules ...` with the SPA rule and security headers matching the existing apps' header set; `create-branch --branch-name main`; set env `VITE_CHAT_URL`.
- [ ] **Step 4:** First deploy without GitHub OAuth: `VITE_CHAT_URL=<url> npm run build`, zip `dist/`, `create-deployment` + upload + `start-deployment`; poll `get-job` until `SUCCEED`.
- [ ] **Step 5:** Update the Lambda `ALLOWED_ORIGINS` to include `https://main.<appId>.amplifyapp.com` (rerun `deploy-chat.sh`).
- [ ] **Step 6:** Verify live: `curl -sI https://main.<appId>.amplifyapp.com/` is 200; `.../projects` is 200 and serves the app HTML; open the site in Chrome, confirm the page renders, a missing image shows the placeholder, and the terminal chat streams an answer.
- [ ] **Step 7:** Hand-off to the user: connect repo `aadhi0612/portfolio` branch `main` in the Amplify console (needs their GitHub authorization, which can't be automated); after that, pushes auto-deploy. Commit: `chore: amplify config and deploy scripts`.

### Follow-ups (separate plans, not started)

- Import posts and images from the LinkedIn archive into draft content files (user reviews before commit).
- Build the projects list from GitHub repos.
- Delete `server/` once nothing depends on local dev chat; remove stale `dist/` copy from the project root listing.
