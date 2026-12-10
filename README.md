# Repro: drizzle-orm packages get separate Renovate branches

This repo depends on `drizzle-orm`, `drizzle-kit` and `drizzle-zod`, which all come from github.com/drizzle-team/drizzle-orm. With `renovate.json` extending only `group:monorepos`, Renovate still puts each update on its own branch.

| | |
| --- | --- |
| Upstream | https://github.com/renovatebot/renovate/pull/48791 |
| `drizzle-orm` | 0.45.0 (capped at 0.45.2) |
| `drizzle-kit` | 0.31.8 (capped at 0.31.10) |
| `drizzle-zod` | 0.8.1 (capped at 0.8.2) |
| `node` / `pnpm` | 26.15.0 / 11.29.0 |

## Run it

```bash
# needs a renovatebot/renovate checkout after `pnpm install`, and RENOVATE_TOKEN set
./repro.sh <path-to-renovate-checkout>
```

## Expected

All three updates go on one branch, `renovate/drizzle-orm-monorepo`.

## Actual

On Renovate main `4e0fccd35`, each package gets its own branch:

```
drizzle-orm  0.45.0 -> 0.45.2  renovate/drizzle-orm-0.x
drizzle-zod  0.8.1 -> 0.8.2  renovate/drizzle-zod-0.x
drizzle-kit  0.31.8 -> 0.31.10  renovate/drizzle-kit-0.x
FAIL: 3 drizzle updates on 3 branches, expected 3 on 1
```

## Control

Run the same command on the PR head `9631f6b76`. It adds `drizzle-orm` to `lib/data/monorepo.json`:

```
drizzle-orm  0.45.0 -> 0.45.2  renovate/drizzle-orm-monorepo
drizzle-zod  0.8.1 -> 0.8.2  renovate/drizzle-orm-monorepo
drizzle-kit  0.31.8 -> 0.31.10  renovate/drizzle-orm-monorepo
PASS: all drizzle updates on renovate/drizzle-orm-monorepo
```
