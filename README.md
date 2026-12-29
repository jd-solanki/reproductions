# Repro: a Vitest run removes the Blob stores of a running `nuxt dev`

A Nuxt app with two Blob stores, `default` and `private`, and a Vitest config with `vitehub({ blob: true })`.
Uploads to `private` answer 200 in `nuxt dev`. After `vitest run` in the same folder, they answer 500.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/8521 |
| `vite-hub`, `@vite-hub/blob` | 0.19.0 (0.17.1 and 0.18.0 fail too) |
| `nuxt` / `nitro` / `vitest` | 4.7.1 / 3.0.26122300 / 5.1.2 |
| `node` / `pnpm` | v24.15.0 / 9.15.4 |

## Run it

```bash
pnpm install
pnpm repro
```

It starts `nuxt dev` on a free port, uploads to the `private` store, runs `vitest run`, uploads again, and stops the
dev server.

## Expected

```
fresh dev server: HTTP 200, "private" in .vitehub/nitro/blob/runtime.mjs: true
after `vitest run`: HTTP 200, "private" in .vitehub/nitro/blob/runtime.mjs: true
```

## Actual

```
fresh dev server: HTTP 200, "private" in .vitehub/nitro/blob/runtime.mjs: true
after `vitest run`: HTTP 500, "private" in .vitehub/nitro/blob/runtime.mjs: false
BLOB_STORE_NOT_FOUND: Blob store "private" was not found. Stores: "default".
```

## Control

In `vitest.config.ts`, change `blob: true` to `blob: false`. The run ends on 200.

It also ends on 200 when `vitest.config.ts` gets the same `blob.stores` as `nuxt.config.ts`. The Vitest run then
renders the same stores into the dev server's file.
