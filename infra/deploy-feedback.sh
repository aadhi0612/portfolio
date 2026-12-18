#!/usr/bin/env bash
# Creates or updates the private feedback backend: DynamoDB table + write-only Lambda. Idempotent.
# Usage: infra/deploy-feedback.sh [comma,separated,allowed,origins]
set -euo pipefail

REGION=us-east-1
FN=aadhityaa-portfolio-feedback
ROLE=aadhityaa-portfolio-feedback-role
TABLE=aadhityaa-portfolio-feedback
ORIGINS="${1:-https://withaadhi.com,https://www.withaadhi.com,https://main.dfwvty7ammpjq.amplifyapp.com,http://localhost:5173}"
ZIP=lambda/feedback/dist/feedback.zip
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
export AWS_DEFAULT_REGION=$REGION AWS_PAGER=""
cd "$(dirname "$0")/.."

[ -f "$ZIP" ] || { echo "missing $ZIP; run: node lambda/feedback/build.mjs"; exit 1; }

# 1. Table (on-demand, so no idle cost) with point-in-time recovery
if ! aws dynamodb describe-table --table-name "$TABLE" >/dev/null 2>&1; then
  aws dynamodb create-table --table-name "$TABLE" --billing-mode PAY_PER_REQUEST \
    --attribute-definitions AttributeName=id,AttributeType=S --key-schema AttributeName=id,KeyType=HASH >/dev/null
  aws dynamodb wait table-exists --table-name "$TABLE"
  aws dynamodb update-continuous-backups --table-name "$TABLE" \
    --point-in-time-recovery-specification PointInTimeRecoveryEnabled=true >/dev/null
fi
TABLE_ARN=$(aws dynamodb describe-table --table-name "$TABLE" --query Table.TableArn --output text)

# 2. Role: logging + PutItem on exactly this table (no read access)
cat > "$TMP/trust.json" <<JSON
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}
JSON
NEW_ROLE=0
if ! aws iam get-role --role-name "$ROLE" >/dev/null 2>&1; then
  aws iam create-role --role-name "$ROLE" --assume-role-policy-document "file://$TMP/trust.json" >/dev/null
  NEW_ROLE=1
fi
aws iam attach-role-policy --role-name "$ROLE" --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
cat > "$TMP/put.json" <<JSON
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Action":"dynamodb:PutItem","Resource":"$TABLE_ARN"}]}
JSON
aws iam put-role-policy --role-name "$ROLE" --policy-name put-feedback --policy-document "file://$TMP/put.json"
ROLE_ARN=$(aws iam get-role --role-name "$ROLE" --query Role.Arn --output text)
[ "$NEW_ROLE" = 1 ] && sleep 12

# 3. Function
cat > "$TMP/env.json" <<JSON
{"Variables":{"TABLE_NAME":"$TABLE","ALLOWED_ORIGINS":"$ORIGINS"}}
JSON
if aws lambda get-function --function-name "$FN" >/dev/null 2>&1; then
  aws lambda update-function-code --function-name "$FN" --zip-file "fileb://$ZIP" >/dev/null
  aws lambda wait function-updated --function-name "$FN"
  aws lambda update-function-configuration --function-name "$FN" --environment "file://$TMP/env.json" >/dev/null
  aws lambda wait function-updated --function-name "$FN"
else
  aws lambda create-function --function-name "$FN" --runtime nodejs22.x --handler index.handler \
    --role "$ROLE_ARN" --zip-file "fileb://$ZIP" --memory-size 128 --timeout 10 \
    --environment "file://$TMP/env.json" >/dev/null
  aws lambda wait function-active-v2 --function-name "$FN"
fi

# 4. Public function URL (CORS handled in the handler)
if ! aws lambda get-function-url-config --function-name "$FN" >/dev/null 2>&1; then
  aws lambda create-function-url-config --function-name "$FN" --auth-type NONE >/dev/null
fi
FN_ARN=$(aws lambda get-function --function-name "$FN" --query Configuration.FunctionArn --output text)
cat > "$TMP/fn-policy.json" <<JSON
{"Version":"2012-10-17","Statement":[
 {"Sid":"FunctionURLAllowPublicAccess","Effect":"Allow","Principal":"*","Action":"lambda:InvokeFunctionUrl","Resource":"$FN_ARN","Condition":{"StringEquals":{"lambda:FunctionUrlAuthType":"NONE"}}},
 {"Sid":"FunctionURLAllowInvokeFunction","Effect":"Allow","Principal":"*","Action":"lambda:InvokeFunction","Resource":"$FN_ARN","Condition":{"Bool":{"lambda:InvokedViaFunctionUrl":"true"}}}
]}
JSON
python3 - "$FN_ARN" "$TMP/fn-policy.json" <<'PY'
import sys, boto3
boto3.client("lambda", region_name="us-east-1").put_resource_policy(ResourceArn=sys.argv[1], Policy=open(sys.argv[2]).read())
PY

# 5. Cost guard
aws lambda put-function-concurrency --function-name "$FN" --reserved-concurrent-executions 3 >/dev/null \
  || echo "WARNING: could not set reserved concurrency (account quota?)"

aws lambda get-function-url-config --function-name "$FN" --query FunctionUrl --output text
