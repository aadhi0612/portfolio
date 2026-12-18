#!/usr/bin/env bash
# Creates or updates the portfolio chat Lambda. Idempotent.
# Usage: infra/deploy-chat.sh [comma,separated,allowed,origins]
set -euo pipefail

REGION=us-east-1
FN=aadhityaa-portfolio-chat
ROLE=aadhityaa-portfolio-chat-role
SECRET=aadhityaa-portfolio/openrouter
KEYFILE="$HOME/.config/aadhityaa-portfolio/openrouter.key"
ORIGINS="${1:-https://withaadhi.com,https://www.withaadhi.com,https://main.dfwvty7ammpjq.amplifyapp.com,http://localhost:5173}"
ZIP=lambda/chat/dist/chat.zip
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
export AWS_DEFAULT_REGION=$REGION AWS_PAGER=""

[ -f "$ZIP" ] || { echo "missing $ZIP; run: node lambda/chat/build.mjs"; exit 1; }
[ -s "$KEYFILE" ] || { echo "missing $KEYFILE"; exit 1; }

# 1. Secret (value passed by file reference so it never shows in the process list)
if aws secretsmanager describe-secret --secret-id "$SECRET" >/dev/null 2>&1; then
  aws secretsmanager put-secret-value --secret-id "$SECRET" --secret-string "file://$KEYFILE" >/dev/null
else
  aws secretsmanager create-secret --name "$SECRET" --secret-string "file://$KEYFILE" >/dev/null
fi
SECRET_ARN=$(aws secretsmanager describe-secret --secret-id "$SECRET" --query ARN --output text)

# 2. Role: logging + read exactly one secret
cat > "$TMP/trust.json" <<JSON
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}
JSON
NEW_ROLE=0
if ! aws iam get-role --role-name "$ROLE" >/dev/null 2>&1; then
  aws iam create-role --role-name "$ROLE" --assume-role-policy-document "file://$TMP/trust.json" >/dev/null
  NEW_ROLE=1
fi
aws iam attach-role-policy --role-name "$ROLE" --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
cat > "$TMP/secret-policy.json" <<JSON
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Action":"secretsmanager:GetSecretValue","Resource":"$SECRET_ARN"}]}
JSON
aws iam put-role-policy --role-name "$ROLE" --policy-name read-openrouter-secret --policy-document "file://$TMP/secret-policy.json"
ROLE_ARN=$(aws iam get-role --role-name "$ROLE" --query Role.Arn --output text)
[ "$NEW_ROLE" = 1 ] && sleep 12   # IAM propagation

# 3. Function
cat > "$TMP/env.json" <<JSON
{"Variables":{"OPENROUTER_SECRET_ID":"$SECRET","ALLOWED_ORIGINS":"$ORIGINS"}}
JSON
if aws lambda get-function --function-name "$FN" >/dev/null 2>&1; then
  aws lambda update-function-code --function-name "$FN" --zip-file "fileb://$ZIP" >/dev/null
  aws lambda wait function-updated --function-name "$FN"
  aws lambda update-function-configuration --function-name "$FN" --environment "file://$TMP/env.json" >/dev/null
  aws lambda wait function-updated --function-name "$FN"
else
  aws lambda create-function --function-name "$FN" --runtime nodejs22.x --handler index.handler \
    --role "$ROLE_ARN" --zip-file "fileb://$ZIP" --memory-size 256 --timeout 60 \
    --environment "file://$TMP/env.json" >/dev/null
  aws lambda wait function-active-v2 --function-name "$FN"
fi

# 4. Public function URL with response streaming. CORS is handled in the handler, not here.
if ! aws lambda get-function-url-config --function-name "$FN" >/dev/null 2>&1; then
  aws lambda create-function-url-config --function-name "$FN" --auth-type NONE --invoke-mode RESPONSE_STREAM >/dev/null
fi
# Resource policy for public function-URL access (both statements are required since Oct 2025).
FN_ARN=$(aws lambda get-function --function-name "$FN" --query Configuration.FunctionArn --output text)
cat > "$TMP/fn-policy.json" <<JSON
{"Version":"2012-10-17","Statement":[
 {"Sid":"FunctionURLAllowPublicAccess","Effect":"Allow","Principal":"*","Action":"lambda:InvokeFunctionUrl","Resource":"$FN_ARN","Condition":{"StringEquals":{"lambda:FunctionUrlAuthType":"NONE"}}},
 {"Sid":"FunctionURLAllowInvokeFunction","Effect":"Allow","Principal":"*","Action":"lambda:InvokeFunction","Resource":"$FN_ARN","Condition":{"Bool":{"lambda:InvokedViaFunctionUrl":"true"}}}
]}
JSON
# (the installed AWS CLI lacks put-resource-policy, so use boto3)
python3 - "$FN_ARN" "$TMP/fn-policy.json" <<'PY'
import sys, boto3
arn, path = sys.argv[1], sys.argv[2]
boto3.client("lambda", region_name="us-east-1").put_resource_policy(ResourceArn=arn, Policy=open(path).read())
PY

# 5. Cost guard: cap concurrency (may fail on accounts with a low concurrency quota)
aws lambda put-function-concurrency --function-name "$FN" --reserved-concurrent-executions 5 >/dev/null \
  || echo "WARNING: could not set reserved concurrency (account quota?)"

aws lambda get-function-url-config --function-name "$FN" --query FunctionUrl --output text
