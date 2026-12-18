#!/usr/bin/env bash
# Prints all visitor feedback, newest first. Reads the private DynamoDB table with your own AWS credentials.
set -euo pipefail
export AWS_DEFAULT_REGION=us-east-1 AWS_PAGER=""
TMP="$(mktemp)"; trap 'rm -f "$TMP"' EXIT
aws dynamodb scan --table-name aadhityaa-portfolio-feedback --output json > "$TMP"
python3 - "$TMP" <<'PY'
import sys, json
items = json.load(open(sys.argv[1]))["Items"]
rows = [{k: list(v.values())[0] for k, v in i.items()} for i in items]
rows.sort(key=lambda r: r["createdAt"], reverse=True)
for r in rows:
    print(f'{r["createdAt"][:16]}  {r.get("rating", "-")}/5  {r.get("name", "anonymous")}  <{r.get("email", "")}>')
    print("   " + r["message"].replace("\n", "\n   ") + "\n")
print(len(rows), "feedback entries")
PY
