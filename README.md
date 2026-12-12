# Repro: `@nuxtjs/seo` sets `nitro.externals` in dev, which Nitro v3 ignores

A Nuxt app with `@nuxtjs/seo` as its only module, and every module it installs turned off where
it has a switch. `nuxt dev` prints `NUXT_B9001`.

| | |
| --- | --- |
| Upstream | https://github.com/harlan-zw/nuxt-seo/issues/761 |
| `@nuxtjs/seo` | 6.2.0 |
| `nuxt` / `nitro` | 4.7.1 / 3.0.261103-rc |
| `node` / `pnpm` | 24.15.0 / 9.15.4 |

## Run it

```bash
pnpm install
pnpm repro
```

`pnpm repro` starts `nuxt dev`, waits until it is ready, and exits 1 when the warning was printed.

## Expected

No warning: on Nitro v3 the module leaves `nitro.externals` alone.

## Actual

```
WARN  [NUXT_B9001] The following nitro config options are no longer supported by Nitro v3 and were ignored: externals.
FAIL: 1 warning(s)
```

Only `nuxt dev` prints it. The module sets the option in its development checks.

## Control

Add `nuxtseo: { enabled: false }` to `nuxt.config.ts`. The warning goes away.
