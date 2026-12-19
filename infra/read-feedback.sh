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
    who = f'{r.get("name", "anonymous")}  <{r.get("email", "")}>'
    if r.get("type") == "speaker":
        print(f'{r["createdAt"][:16]}  SPEAKER  {who}  [{r.get("format", "-")}]  {r.get("linkedin", "")}')
        print("   Topic: " + r.get("topic", ""))
    elif r.get("type") == "hello":
        print(f'{r["createdAt"][:16]}  HELLO  {who}')
    else:
        print(f'{r["createdAt"][:16]}  {r.get("rating", "-")}/5  {who}  event: {r.get("event", "-")} ({r.get("eventDetails", "")})')
    print("   " + r["message"].replace("\n", "\n   ") + "\n")
n = sum(1 for r in rows if r.get("type") == "speaker")
print(len(rows) - n, "feedback entries,", n, "speaker requests")
PY
