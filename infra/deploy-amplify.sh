#!/usr/bin/env bash
# Creates the Amplify app (if missing) and deploys a local build of dist/ by zip upload.
# Once the GitHub repo is connected in the Amplify console, pushes deploy automatically instead.
set -euo pipefail
export AWS_DEFAULT_REGION=us-east-1 AWS_PAGER=""
APP_NAME=aadhityaa-portfolio
BRANCH=main
cd "$(dirname "$0")/.."

CHAT_URL=$(aws lambda get-function-url-config --function-name aadhityaa-portfolio-chat --query FunctionUrl --output text)
FEEDBACK_URL=$(aws lambda get-function-url-config --function-name aadhityaa-portfolio-feedback --query FunctionUrl --output text 2>/dev/null || true)

APP_ID=$(aws amplify list-apps --query "apps[?name=='$APP_NAME'].appId | [0]" --output text)
if [ "$APP_ID" = "None" ] || [ -z "$APP_ID" ]; then
  RULES='[{"source":"</^[^.]+$|\\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp|mp4|pdf)$)([^.]+$)/>","target":"/index.html","status":"200"}]'
  HEADERS=$'customHeaders:\n  - pattern: "**/*"\n    headers:\n      - key: Strict-Transport-Security\n        value: "max-age=31536000; includeSubDomains"\n      - key: X-Content-Type-Options\n        value: nosniff\n      - key: X-Frame-Options\n        value: DENY\n      - key: Referrer-Policy\n        value: strict-origin-when-cross-origin\n'
  APP_ID=$(aws amplify create-app --name "$APP_NAME" --platform WEB \
    --custom-rules "$RULES" --custom-headers "$HEADERS" \
    --environment-variables "VITE_CHAT_URL=$CHAT_URL,VITE_FEEDBACK_URL=$FEEDBACK_URL" --query app.appId --output text)
  aws amplify create-branch --app-id "$APP_ID" --branch-name "$BRANCH" --stage PRODUCTION >/dev/null
fi
aws amplify update-app --app-id "$APP_ID" --environment-variables "VITE_CHAT_URL=$CHAT_URL,VITE_FEEDBACK_URL=$FEEDBACK_URL" >/dev/null
DOMAIN=$(aws amplify get-app --app-id "$APP_ID" --query app.defaultDomain --output text)
echo "app $APP_ID  https://$BRANCH.$DOMAIN"

VITE_CHAT_URL="$CHAT_URL" VITE_FEEDBACK_URL="$FEEDBACK_URL" npm run build >/dev/null
rm -f /tmp/portfolio-dist.zip
(cd dist && zip -qr /tmp/portfolio-dist.zip .)

read -r JOB URL < <(aws amplify create-deployment --app-id "$APP_ID" --branch-name "$BRANCH" --query '[jobId,zipUploadUrl]' --output text)
curl -sS -X PUT -H "Content-Type: application/zip" --data-binary @/tmp/portfolio-dist.zip "$URL" >/dev/null
aws amplify start-deployment --app-id "$APP_ID" --branch-name "$BRANCH" --job-id "$JOB" >/dev/null

for _ in $(seq 1 40); do
  S=$(aws amplify get-job --app-id "$APP_ID" --branch-name "$BRANCH" --job-id "$JOB" --query job.summary.status --output text)
  echo "deploy $JOB: $S"
  [ "$S" = SUCCEED ] && break
  [ "$S" = FAILED ] && { echo "deployment failed"; exit 1; }
  sleep 5
done
echo "LIVE: https://$BRANCH.$DOMAIN"
