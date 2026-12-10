#!/usr/bin/env bash
# Usage: ./repro.sh <path-to-renovatebot/renovate-checkout>
# Needs RENOVATE_TOKEN (any GitHub token) in the env for lookups.
set -euo pipefail

renovate=$(cd "${1:?usage: ./repro.sh <path-to-renovate-checkout>}" && pwd)
repro=$(cd "$(dirname "$0")" && pwd)
report=$(mktemp)

# The local platform lists files through git, so they must be committed.
(cd "$repro" && LOG_LEVEL=${LOG_LEVEL:-warn} node "$renovate/lib/renovate.ts" \
  --platform=local --dry-run=lookup --onboarding=false \
  --report-type=file --report-path="$report")

# One line per varlock update: depName, newVersion, branchName.
rows=$(jq -r '.repositories.local.packageFiles[][].deps[]
  | select(.depName | test("^(@varlock/|varlock$)")) | .depName as $d
  | .updates[] | "\($d)\t\(.newVersion)\t\(.branchName)"' "$report" | sort)
printf '%s\n' "$rows" | column -t
rm -f "$report"

count=$(printf '%s\n' "$rows" | grep -c . || true)
unique=$(printf '%s\n' "$rows" | cut -f3 | sort -u | grep -c . || true)
if [ "$count" -lt 3 ]; then
  echo "FAIL: expected 3 varlock updates, got $count" >&2; exit 1
fi
if [ "$unique" -ne 1 ]; then
  echo "FAIL: $count varlock updates spread over $unique branches; expected 1" >&2; exit 1
fi
echo "PASS: all $count varlock updates share one branch"
