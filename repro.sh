#!/usr/bin/env bash
# Usage: ./repro.sh <path-to-renovate-checkout>
# Runs Renovate on this directory and checks that all drizzle updates share one branch.
set -euo pipefail

renovate_dir=$(cd "${1:?usage: ./repro.sh <path-to-renovate-checkout>}" && pwd)
repro_dir=$(cd "$(dirname "$0")" && pwd)
report=$(mktemp -d)/report.json

cd "$repro_dir"
LOG_LEVEL=${LOG_LEVEL:-warn} node "$renovate_dir/lib/renovate.ts" \
  --platform=local --dry-run=lookup \
  --report-type=file --report-path="$report"

node - "$report" <<'JS'
const report = require(process.argv[2]);
const rows = Object.values(report.repositories.local.packageFiles)
  .flat()
  .flatMap((f) => f.deps)
  .filter((d) => d.depName.startsWith('drizzle-'))
  .flatMap((d) => d.updates.map((u) => [d.depName, `${d.currentValue} -> ${u.newVersion}`, u.branchName]));
for (const r of rows) console.log(r.join('  '));
const branches = new Set(rows.map((r) => r[2]));
if (rows.length !== 3 || branches.size !== 1) {
  console.error(`FAIL: ${rows.length} drizzle updates on ${branches.size} branches, expected 3 on 1`);
  process.exit(1);
}
console.log(`PASS: all drizzle updates on ${[...branches][0]}`);
JS
