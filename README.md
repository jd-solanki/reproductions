# Repro: under `nuxt dev` with Cloudflare bindings, each request that queries Postgres leaves a connection open

A Nuxt app with one Postgres Database and one route that runs `select 1`. It uses the `cloudflare_module` preset, and `nitro-cloudflare-dev` for the Cloudflare bindings in dev. Each request to the route opens a new Postgres connection, and the connection stays open after the response.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/8464 |
| `vite-hub` / `@vite-hub/database` | 0.18.0 |
| `nuxt` / `nitro` | 4.7.1 / 3.0.261103-rc |
| `nitro-cloudflare-dev` / `postgres` | 0.2.2 / 4.4.0 |
| `node` / `pnpm` | 24.15.0 / 9.15.4 |

## Run it

Needs Docker, and the free ports 54371 and 34571.

```bash
pnpm install
pnpm repro
```

`repro.mjs` starts Postgres in a container and starts `nuxt dev`. It sends 10 requests, one after the other, and counts the app's connections in `pg_stat_activity`. It exits 1 when they grow. It always stops the dev server and removes the container.

## Expected

The number of connections does not grow with the number of requests.

## Actual

```
preset cloudflare_module, max_connections 100
before: 0 connections
after 10 sequential requests and 3 s idle: 10 connections
BUG: connections grow with the number of requests.
```

`pnpm repro:limit` runs the same app with `max_connections=13`. Postgres keeps 3 of those for superusers, so the app can open 10. The next requests wait for more than 30 seconds, then answer 500:

```
request 10: 200 {"ok":true,"userAgent":"Node.js/24"} (12 ms), connections: 10
request 11: 500 { "error": true, "stack": [ "Failed query: select 1", "at Object.query (39937 ms), connections: 10
request 12: 500 { "error": true, "stack": [ "Failed query: select 1", "at Object.query (37761 ms), connections: 10
after 12 sequential requests and 3 s idle: 10 connections
first Postgres error in the nuxt dev log: PostgresError [53300]: remaining connection slots are reserved for roles with the SUPERUSER attribute
```

`nitro-cloudflare-dev` sets `globalThis.__env__`. The generated `.vitehub/nitro/database/request-scope.mjs` then opens a Cloudflare request scope for each request. In a scope, `getDb()` in `packages/database/src/runtime/postgres-database.ts` makes a new client and keeps it only in a `WeakMap`. Nothing calls `end()` on that client. The route answers with `navigator.userAgent`, `Node.js/24`: dev runs in Node, where the socket outlives the request.

This repro does not test a deployed Worker.

## Control

The same app with a Node preset is green:

```bash
REPRO_PRESET=node_server pnpm repro
```

```
preset node_server, max_connections 100
before: 0 connections
after 10 sequential requests and 3 s idle: 1 connections
OK: connections do not grow with the number of requests.
```

It is also green, with 1 connection, on `cloudflare_module` when `nitro-cloudflare-dev` is removed from `modules` in `nuxt.config.ts`.
