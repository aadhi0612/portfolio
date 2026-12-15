# Infra scripts

- `deploy-chat.sh [origins]`: creates/updates the chat Lambda, its role, the Secrets Manager secret and a public streaming function URL (us-east-1). Run `node lambda/chat/build.mjs` first.
- `deploy-amplify.sh`: creates the Amplify app `aadhityaa-portfolio` and deploys `dist/` by zip.

The OpenRouter key lives at `~/.config/aadhityaa-portfolio/openrouter.key` (never in the repo).

## Local development
`server/index.js` no longer reads `.env`. Start it with the key from outside the repo:

    OPENROUTER_API_KEY=$(cat ~/.config/aadhityaa-portfolio/openrouter.key) node --import tsx server/index.js
    npm run dev
