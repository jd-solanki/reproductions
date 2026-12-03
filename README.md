# Repro: Blob `fs` signed links say `NUXT_APP_SECRET` works, but only `VITEHUB_SECRET` signs

A Nuxt app with one `fs` Blob store and a route that calls `blob.sign('hello.txt')`. With only `NUXT_APP_SECRET` set, `sign()` fails, and its message says `NUXT_APP_SECRET` would do.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/6120 |
| `vite-hub` / `@vite-hub/blob` | 0.7.0 |
| `nuxt` | 4.7.1 |
| `node` / `pnpm` | 24.20.0 / 11.8.0 |

## Run it

```bash
pnpm install
pnpm build && pnpm repro
```

`repro.mjs` starts `.output/server/index.mjs` twice, once with only `NUXT_APP_SECRET` and once with only `VITEHUB_SECRET` (both 44 characters), and calls `/api/sign`. It exits 1 when either run has no URL.

## Expected

The Blob message and docs name the variable that ViteHub reads. Either `NUXT_APP_SECRET` signs the link, as the message, `packages/blob/README.md` and `docs/blob/server-api.md` say, or nothing claims it does, as `docs/env/app-secret.md` says.

## Actual

```
only NUXT_APP_SECRET set: {"error":"The Blob sign operation failed on the \"default\" store.","cause":"The links of `fs` stores need VITEHUB_SECRET or NUXT_APP_SECRET in the runtime environment."}
only VITEHUB_SECRET set: {"url":"/_vitehub/blob-signed/default/hello.txt?expires=1796293225&signature=d1e2…"}
[ELIFECYCLE] Command failed with exit code 1.
```

## Control

Set `VITEHUB_SECRET` instead of `NUXT_APP_SECRET`: the second line above.
