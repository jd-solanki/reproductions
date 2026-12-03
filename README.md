# Repro: `nuxthub` codemod leaves `$production.hub` behind

`fixture/` is a NuxtHub 0.10 app that sets its production R2 bucket and Hyperdrive ID under `$production.hub`. The `nuxthub` codemod moves the root `hub` to `vitehub` and removes `@nuxthub/core`, but it leaves `$production.hub` as it was, and no follow-up mentions it.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/6111 |
| `@vite-hub/codemods` | 0.7.0 |
| `@nuxthub/core` (fixture) | 0.10.13 |
| `node` / `pnpm` | 24.20.0 / 9.15.4 |

## Run it

```bash
pnpm install
pnpm repro
```

`pnpm repro` copies `fixture/` to a temp dir, runs `npx @vite-hub/codemods@0.7.0 nuxthub <dir>` there, prints the new `nuxt.config.ts` and the follow-ups, and fails when `$production.hub` is still there and no follow-up names it. The fixture's own dependencies are not installed because the codemod does not need them.

## Expected

The codemod moves each `$production.hub` setting, or lists it as a manual follow-up, the same way it does for root `hub`.

## Actual

```txt
--- nuxt.config.ts after the codemod
export default defineNuxtConfig({
  modules: ['vite-hub/nuxt'],
  vitehub: {
    host: 'node',
    database: true,
    blob: true,
  },
  $production: {
    hub: {
      blob: {
        driver: 'cloudflare-r2',
        binding: 'BLOB',
        bucketName: 'my-bucket',
      },
      db: {
        dialect: 'postgresql',
        connection: {
          hyperdriveId: '00000000000000000000000000000000',
        },
      },
    },
  },
})

--- report
Manual follow-ups (8):
  1. nuxt.config.ts:4 ViteHub needs a host, so the codemod set vitehub.host to "node". ...
  2. server/db The codemod found no schema in server/db/. ...
  3.-8. (database baseline and local data steps, none about $production)

FAIL: $production.hub is still in nuxt.config.ts, @nuxthub/core is gone, and no follow-up names it
```

## Control

Put the same `blob` and `db` settings under root `hub` instead. The codemod then lists both:

```txt
1. nuxt.config.ts:6 hub.blob was { driver: 'cloudflare-r2', binding: 'BLOB', bucketName: 'my-bucket' }. The codemod set blob: true, ... set the driver options under vitehub.blob by hand.
4. server/databases/default/index.ts No Definition was generated. Move hub.db.connection.hyperdriveId to cloudflare.hyperdriveId: "00000000000000000000000000000000" in your Database Definition. ...
```
