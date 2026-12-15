# Serverless portfolio on AWS Amplify: design

## Intent
Turn the existing Vite + React portfolio into a serverless site on a **new** AWS Amplify app. It showcases every event and project Aadhityaa has done, with content and images taken from their LinkedIn posts and GitHub. Adding a new event later must be cheap: add files, push, done.

## Goals
- Static site hosted on Amplify (new app `aadhityaa-portfolio`, us-east-1). The existing `arachne-*` apps are not touched.
- The "ask about me" chat keeps working, as a Lambda function instead of `server/index.js`.
- Each event and project is its own content file (JSON + images), so adding one needs no code change.
- Real images from LinkedIn posts replace the dashed "add image" placeholders.
- Projects list is built from GitHub repos plus the LinkedIn posts.

## Non-goals
- No database, no admin UI, no login. Content is edited as files in the repo.
- No scraping LinkedIn behind the user's back. The source is their own data export (and their own logged-in Chrome only if the export is missing something).
- No redesign of the current look unless asked.

## Anti-goals (failure even if it "works")
- The OpenRouter key ends up in the repo, the built site, or the browser.
- Anyone on the internet can run up the OpenRouter bill through the chat endpoint.
- Content from the archive is published without the user seeing it first.

## Constraints
- LinkedIn's API cannot read the user's own posts (403 confirmed), so the data export is the source of truth.
- The folder is not a git repo yet. `dist/` is a stale build copy. `.env` and `open-router-api-key` hold a live key in plain files.
- AWS account 471112802887, user `aadhi_system`.

## Approaches considered
1. **GitHub repo connected to Amplify (chosen).** Push rebuilds the site. Needs a new repo under `aadhi0612`.
2. Manual zip upload to Amplify. No GitHub, but every update is a manual rebuild and upload. Rejected: bad fit for "add events one after another".
3. S3 + CloudFront by hand. More control, more setup, and no build pipeline. Rejected: Amplify already does this.

## Design
- **Repo:** `aadhi0612/portfolio`, **private for now (my call; flip to public any time)**. `.env`, key files, `dist/`, `node_modules/` are git-ignored.
- **Build:** Amplify runs `npm ci && npm run build`, publishes `dist/`, with an SPA rewrite so React Router paths work.
- **Content:** `src/content/events/<slug>.json`, `src/content/projects/<slug>.json`, images in `public/images/<slug>/`. `data.ts` loads these files instead of holding the data inline. Profile, skills, education and experience stay in `data.ts`.
- **Chat:** one Lambda (Node) with a function URL, restricted CORS to the Amplify domain. It reads the OpenRouter key from Secrets Manager. It builds the prompt from the same content files. Basic rate limit (my call: per-IP throttle plus a reserved concurrency cap on the function).
- **Secrets:** key moved to Secrets Manager, local copies deleted, key rotated by the user at OpenRouter.
- **Archive import:** when the export arrives, a script parses posts into draft event files and copies images. The user reviews the drafts before anything is committed or pushed.

## Order of work
1. Clean up: move secrets out, add `.gitignore`, init git.
2. Restructure content into per-entry files (site looks identical).
3. Chat Lambda + Secrets Manager.
4. Create GitHub repo and the Amplify app, first deploy.
5. When the archive arrives: import drafts, user reviews, push.
6. GitHub project list added to the projects.

## Left to the builder
Lambda runtime details, IAM role scoping, exact rate-limit numbers, file naming of slugs, Amplify build-spec details.

## Open
- Repo visibility (private chosen for now).
- Whether to keep the chat feature (assumed yes).
