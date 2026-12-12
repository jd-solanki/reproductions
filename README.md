# Repro: `nuxt-ai-ready` adds a `/**.md` route rule that warns on Nitro v3

A Nuxt app with `nuxt-ai-ready` as its only module and no route rules of its own. `nuxt dev` prints
two warnings about a rule the app did not write.

| | |
| --- | --- |
| Upstream | https://github.com/harlan-zw/nuxt-ai-ready/issues/298 |
| `nuxt-ai-ready` | 3.7.0 |
| `nuxt` / `nitro` | 4.7.1 / 3.0.261103-rc |
| `node` / `pnpm` | 24.15.0 / 9.15.4 |

## Run it

```bash
pnpm install
pnpm repro
```

`pnpm repro` starts `nuxt dev`, waits until it is ready, and exits 1 when a warning was printed.

## Expected

No warning: the app sets no route rules, so it has nothing to check or split.

## Actual

```
WARN  [NUXT_B4029] The route rule /**.md contains **.md, which matches different paths with Nitro v3 than with nitropack.
WARN  [h3] rules: compiler: preMerge could not be applied — falling back to plain compilation.
[h3] rules: preMerge: /**.md and /llms/** partially overlap — the most specific match is ambiguous. Split the overlap into explicit rules or disable preMerge.
```

Both rules, `/**.md` and `/llms/**`, come from the module. An app rule such as `/docs/**` overlaps
with `/**.md` the same way.

## Control

Remove `nuxt-ai-ready` from `modules` in `nuxt.config.ts`. Both warnings go away.
