# Repro: `nuxt-og-image` leaves a bare `mocked-exports/proxy` import in the Worker on Nitro v3

A Nuxt app on Nitro v3 (`cloudflare_module` preset) with `nuxt-og-image` and one server route that
imports `ws`, installed with pnpm's default strict layout. The build exits 0, but the route answers
500 in workerd because `mocked-exports/proxy` was never bundled.

| | |
| --- | --- |
| Upstream | https://github.com/nuxt-modules/og-image/issues/882 |
| `nuxt-og-image` | 7.4.1 |
| `nuxt` | 4.7.1 |
| `nitro` | 3.0.26122300 |
| `wrangler` | 4.177.0 |
| `node` / `pnpm` | 24.15.0 / 12.30.1 |

## Run it

```bash
pnpm install
pnpm repro
```

[`repro.mjs`](./repro.mjs) runs `nuxt build`, starts `wrangler dev` on the built Worker, requests
`/api/ws` once, and exits 1 unless the answer is 200. It needs no Cloudflare account.

## Expected

`GET /api/ws -> 200 function`

## Actual

The build warns four times, twice each for `bufferutil` and `utf-8-validate`:

```
bufferutil (1:18) [UNRESOLVED_IMPORT] Could not resolve 'mocked-exports/proxy' in bufferutil
   ╭─[ bufferutil:1:19 ]
   │
 1 │ import proxy from 'mocked-exports/proxy';export default proxy;export * from 'mocked-exports/proxy';
   │                   ───────────┬──────────  
   │                              ╰──────────── Module not found, treating it as an external dependency
───╯
```

Then the request fails:

```
GET /api/ws -> 500 {
  "error": true,
  "status": 500,
  "unhandled": true,
  "statusCode": 500
}
✘ [ERROR] [Error: No such module "_libs/mocked-exports/proxy".

    imported from "_libs/ws.mjs"] {
```

`ws` optionally requires `bufferutil` and `utf-8-validate`. `setupBuildHandler` in `nuxt-og-image`
replaces both with virtual modules that import `mocked-exports/proxy`. A virtual module has no
location on disk, so on Nitro v3 the import only resolves if the app itself can see
`mocked-exports`. Here it is a dependency of `nuxt-og-image` only.

## Control

Add `mocked-exports` to the app, and `pnpm repro` prints `GET /api/ws -> 200 function`:

```bash
pnpm add mocked-exports@0.1.1
pnpm repro
```
