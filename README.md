# Repro: varlock packages get separate Renovate branches

`package.json` pins `varlock` and two `@varlock/*` plugins, all from github.com/dmno-dev/varlock, and `renovate.json` extends only `group:monorepos`. Renovate puts each update on its own branch instead of one `renovate/varlock-monorepo` branch.

| | |
| --- | --- |
| Upstream | https://github.com/renovatebot/renovate/pull/48792 |
| `varlock` | 1.25.0 (capped at 1.26.0) |
| `@varlock/vite-integration` | 1.5.6 (capped at 1.5.7) |
| `@varlock/aws-secrets-plugin` | 1.3.0 (capped at 1.3.1) |
| `renovate` | main `4e0fccd35` |
| `node` / `pnpm` | 26.15.0 / 11.29.0 |

## Run it

From a `renovatebot/renovate` checkout with deps installed (`pnpm install --frozen-lockfile`).
It needs `jq` and a GitHub token for lookups.

```bash
RENOVATE_TOKEN=<github-token> ./repro.sh <path-to-renovate-checkout>
```

The script runs Renovate with `--platform=local --dry-run=lookup --report-type=file` in this directory.
It then checks that every varlock update has the same `branchName` in the report.
The `allowedVersions` caps keep later releases from changing the result.

## Expected

All three updates share one branch, `renovate/varlock-monorepo`.

## Actual

On main `4e0fccd35`, each package gets its own branch:

```
varlock                      1.26.0  renovate/varlock-1.x
@varlock/aws-secrets-plugin  1.3.1   renovate/varlock-aws-secrets-plugin-1.x
@varlock/vite-integration    1.5.7   renovate/varlock-vite-integration-1.x
FAIL: 3 varlock updates spread over 3 branches; expected 1
```

## Control

Run the same command on the PR head `1f713ed96`.
It adds `"varlock": "https://github.com/dmno-dev/varlock"` to `lib/data/monorepo.json`.

```
varlock                      1.26.0  renovate/varlock-monorepo
@varlock/aws-secrets-plugin  1.3.1   renovate/varlock-monorepo
@varlock/vite-integration    1.5.7   renovate/varlock-monorepo
PASS: all 3 varlock updates share one branch
```
