# Repro: `rateLimit.driver: 'kv'` fails the build on the Cloudflare host

A Nuxt app on the `cloudflare` host with a shared, atomic KV store (Upstash) and one route guarded by `requireRateLimit(event, 'x', { limit: 3, window: '1m' })`. Setting `vitehub.rateLimit.driver: 'kv'` to count that limit in the KV store, instead of the Workers Rate Limiting binding, fails the build with `VITE_HUB_R0144`.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/6388 |
| `vite-hub` | 0.9.0 |
| `nuxt` / `nitro` / `@upstash/redis` | 4.7.1 / 3.0.261103-rc / 1.41.1 |
| `node` / `pnpm` | 24.15.0 / 9.15.4 |

## Run it

```bash
pnpm install
pnpm build
```

The Upstash store reads its URL and token at runtime, so the build needs no live store and no env.

## Expected

The build passes and limit `x` counts in the KV store, as it does on the `node` and `vercel` hosts and as the `cloudflare` host already does for windows longer than 60 s. The generated `.output/server/wrangler.json` has no `ratelimits` binding for it.

## Actual

```
 ERROR  [vitehub] rateLimit.driver "kv" works with the "node" and "vercel" hosts only. The "cloudflare" host uses its own Rate Limit. Remove rateLimit.driver, or use the "node" or "vercel" host.
Remove rateLimit.driver to use the driver of the host, or use the node or vercel host to count in KV. On Vercel, Rate Limit needs KV, so remove kv: false.
See https://vitehub.dev/docs/development/diagnostics/vite_hub_r0144

 ELIFECYCLE  Command failed with exit code 1.
```

The check is in `buildRateLimitDriver()` in `node_modules/vite-hub/dist/plugins-*.js`: `configured === "kv" && plan.host !== "node" && plan.host !== "vercel"` throws before the KV store is considered.

## Control

Replace `rateLimit: { driver: 'kv' }` with `rateLimit: true` in `nuxt.config.ts`. The build passes, and `.output/server/wrangler.json` sends the limit to the Workers Rate Limiting binding:

```json
"ratelimits": [
  { "name": "RATE_LIMIT_78", "namespace_id": "3796494847", "simple": { "limit": 3, "period": 60 } }
]
```

`.vitehub/rate-limit/manifest.json` lists it as `"provider": "cloudflare"`, `"enforcement": "best-effort"`, `"scope": "location"`.
