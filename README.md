# Repro: the nuxthub codemod ignores a layer that `extends` names by package

A pnpm workspace: `apps/web` is a NuxtHub 0.10 app that extends the workspace layer `@repro/layer` by package name. The layer holds the Drizzle schema in `server/db/schema.ts` and a server route that imports from `@nuxthub/db`. `@vite-hub/codemods nuxthub` on the app reports no schema and never names the layer.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/6113 |
| `@vite-hub/codemods` | 0.7.0 |
| `node` / `pnpm` | 24.20.0 / 9.15.4 |

## Run it

```bash
pnpm install
pnpm repro
```

`pnpm repro` copies `fixture/` to a temp dir, runs `npx @vite-hub/codemods@0.7.0 nuxthub .` in `apps/web`, prints the report lines about the schema, and fails when the report never names `packages/layer`.

## Expected

The report names the layer the way it does for a relative `extends` path: its `server/db/schema.ts` (ViteHub does not read `server/db/` in a layer) and its server files that still import `@nuxthub/db`.

## Actual

```txt
  2. server/db The codemod found no schema in server/db/. Write the Drizzle tables in a Database Definition at server/databases/default/index.ts with defineDatabase({ schema }) from "vite-hub/database".
  5. Create the migration baseline with `npx vitehub database generate --name baseline`. It writes server/databases/default/migrations/. Do not copy NuxtHub's server/db/migrations/ there.
  ...

packages/layer/server/api/notes.get.ts: import { db, schema } from '@nuxthub/db'

FAIL: the report never names packages/layer, its server/db/schema.ts, or its @nuxthub/db import
```

## Control

In `fixture/apps/web/nuxt.config.ts`, change `extends: ['@repro/layer']` to `extends: ['../../packages/layer']`. `pnpm repro` passes: the report adds

```txt
  3. ../../packages/layer/server/db/schema.ts NuxtHub merged the schema of the layer ../../packages/layer into the app Database: ../../packages/layer/server/db/schema.ts. ViteHub does not read server/db/ in a layer. Export these tables from ../../packages/layer/server/databases/default.ts with defineDatabase({ schema }), and ViteHub merges them into the app Database. See https://vitehub.dev/docs/database/layers-and-packages#tables-from-nuxt-layers.
  4. ../../packages/layer/nuxt.config.ts The server directory could not be resolved statically. Check this layer for server files that need explicit ViteHub imports.
```
