# Repro: the Durable Object Rate Limit admits twice the limit across a window boundary

A Nuxt app on the `cloudflare` host with `rateLimit: true` and no KV, so ViteHub counts in its `ViteHubRateLimit` Durable Object (binding `VITEHUB_RATE_LIMIT`). One route allows 5 requests per 1 minute for key `k`, yet 10 requests within 6 seconds pass when they straddle the start of a clock minute.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/6507 |
| `vite-hub` / `@vite-hub/rate-limit` | 0.10.0 / 0.10.0 |
| `nuxt` / `nitro` | 4.7.1 / 3.0.261103-rc |
| `node` / `pnpm` / `wrangler` | 24.15.0 / 9.15.4 / 4.172.0 |

## Run it

```bash
pnpm install
pnpm repro
```

`pnpm repro` builds the app, starts `wrangler dev` on `.output/server/wrangler.json` (local workerd runs the real Durable Object, fresh state each run), waits until second :55 of the current minute, sends 5 requests to `/api/limited`, waits until second :01 of the next minute, sends 6 more, and exits 1 when more than 5 requests were allowed within any 60 s. It takes up to about 70 s.

The route is `server/api/limited.get.ts`:

```ts
await requireRateLimit(event, 'x', { key: 'k', limit: 5, window: '1m' })
```

## Expected

At most 5 requests are allowed in any 60 s. The 5 requests at :55 use up the limit, so the requests at :01, 6 s later, get `429`.

## Actual

All 10 requests pass; only the 11th, the 6th inside the second clock minute, gets `429`:

```
waiting for 2026-12-08T18:59:55.000Z (limit 5 per 1m, key "k")
2026-12-08T18:59:55.002Z  200
2026-12-08T18:59:55.057Z  200
2026-12-08T18:59:55.068Z  200
2026-12-08T18:59:55.077Z  200
2026-12-08T18:59:55.083Z  200
2026-12-08T19:00:01.002Z  200
2026-12-08T19:00:01.019Z  200
2026-12-08T19:00:01.032Z  200
2026-12-08T19:00:01.041Z  200
2026-12-08T19:00:01.050Z  200
2026-12-08T19:00:01.055Z  429

allowed 10/11; most allowed within 60 s: 10 (in 6.0 s), limit 5
FAIL: 10 requests allowed within 60 s, limit is 5
 ELIFECYCLE  Command failed with exit code 1.
```

The Durable Object counts fixed windows that start on the clock. `windowEnd()` in `node_modules/@vite-hub/rate-limit/dist/durable-object-counter-*.js`:

```js
const resetAt = Math.floor(timestamp / windowMs) * windowMs + windowMs;
```

## Control

None on Cloudflare without an external KV store. ViteHub `main` adds `algorithm: 'sliding-window'` for the `memory` and `kv` drivers only (vite-hub/vitehub#6453); the Durable Object driver keeps one fixed window per window length.
