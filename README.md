# Repro: a Vitest run breaks Rate Limit in a running `nuxt dev`

A Nuxt app on the Cloudflare preset with one rate-limited route. The route answers 200 in `nuxt dev`.
After `vitest run` in the same folder, it answers 503 until the dev server restarts.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/7821 |
| `vite-hub`, `@vite-hub/rate-limit` | 0.17.0 (0.14.0 fails too) |
| `nuxt` / `@nuxt/test-utils` | 4.7.1 / 4.5.0 |
| `node` / `pnpm` | v24.15.0 / 9.15.4 |

## Run it

```bash
pnpm install
pnpm repro
```

It starts `nuxt dev`, calls the route, runs `vitest run`, and calls the route again.

## Expected

```
fresh dev server: HTTP 200, .vitehub driver "memory"
after `vitest run`: HTTP 200, .vitehub driver "memory"
```

## Actual

```
fresh dev server: HTTP 200, .vitehub driver "memory"
after `vitest run`: HTTP 503, .vitehub driver "durable-object"
```

## Control

Remove `alias` from the `unit` project in `vitest.config.ts`. The run then ends on 200, because the
last write to the file happens to be `memory`. The Vitest run still writes the dev server's file.
