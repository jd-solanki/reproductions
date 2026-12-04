# Repro: Vitest cannot load a Nuxt project's config before the first `vitehub database generate`

A Nuxt app with `vite-hub/nuxt`, a Vite plugin that contributes one table, and no migrations yet. `vitest run` with a `defineVitestProject()` project fails while loading the config, with the production build's `DATABASE_CONTRIBUTED_TABLES_NOT_GENERATED`, so not even the plain `unit` test runs.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/6264 |
| `@vite-hub/database` / `vite-hub` | 0.8.0 |
| `nuxt` / `@nuxt/test-utils` | 4.7.1 / 4.4.0 |
| `node` / `pnpm` | 24.20.0 / 12.23.0 |

## Run it

```bash
pnpm install
pnpm test
```

## Expected

The tests run. Loading Nuxt for Vitest is not a production build, and the README says only "A production build fails with `DATABASE_CONTRIBUTED_TABLES_NOT_GENERATED`". A project with no migrations yet (a fresh clone of a template, or a tree that leaves migrations out) can still run its tests.

## Actual

```
failed to load config from /private/tmp/.../vitest.config.ts

⎯⎯⎯⎯⎯⎯⎯ Startup Error ⎯⎯⎯⎯⎯⎯⎯⎯
DATABASE_CONTRIBUTED_TABLES_NOT_GENERATED: Vite plugins add tables or SQL migrations to the Database "default" (server/databases/default/migrations), but its migrations do not have:
  - the table "plugin_items" from "plugin-items" (.../contrib/schema.ts#contributed from plugin "repro/contribute-tables")
Requests that use them could fail after the deploy.
    at assertContributedTablesGenerated (@vite-hub/database/dist/vite-BgBWFbYy.js:1495:71)
    at async Array.<anonymous> (@vite-hub/database/dist/nuxt.js:308:31)
    at async bundle (@nuxt/nitro-v3-server/dist/index.mjs:4048:2)
    at async loadNuxt (@nuxt/kit/dist/index.mjs:1274:9)
    at async startNuxtAndGetViteConfig (@nuxt/test-utils/dist/config.mjs:71:15)
    at async defineVitestProject (@nuxt/test-utils/dist/config.mjs:251:25)
```

`@nuxt/test-utils` loads Nuxt with `dev: false`, and the Nuxt module's `nitro:config` hook counts any load that is not dev, `_prepare` or CLI discovery as a build (`const building = !nuxtOptions.dev && !nuxtOptions._prepare && !nuxtOptions.vitehubCliDiscovery`, `packages/database/src/nuxt.ts`).

## Control

`pnpm exec vitehub database generate`, then `pnpm test`: 1 passed.
