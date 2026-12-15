# Infra scripts

- `deploy-chat.sh [origins]`: creates/updates the chat Lambda, its role, the Secrets Manager secret and a public streaming function URL (us-east-1). Run `node lambda/chat/build.mjs` first.
- `deploy-amplify.sh`: creates the Amplify app `aadhityaa-portfolio` and deploys `dist/` by zip.

The OpenRouter key lives at `~/.config/aadhityaa-portfolio/openrouter.key` (never in the repo).
