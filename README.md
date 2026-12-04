# Repro: postgres.js Database with no URL migrates PGlite, and no `driver` value turns that off

A Vite app with one Postgres Database on the default postgres.js driver: `connection.url` from `DATABASE_URL` and a Cloudflare Hyperdrive binding. With `DATABASE_URL` unset, as in a CI job whose secret is missing, `vitehub database migrate` migrates a local PGlite folder and exits 0.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/6249 |
| `vite-hub` / `@vite-hub/database` | 0.8.0 |
| `@electric-sql/pglite` | 0.5.17 |
| `node` / `pnpm` | 24.20.0 / 12.23.0 |

## Run it

```bash
pnpm install
pnpm repro
```

`repro.mjs` unsets `DATABASE_URL`, `CLOUDFLARE_HYPERDRIVE_ID` and every `PG*` variable, runs `vitehub database migrate`, and exits 1 when migrate exits 0.

## Expected

A Postgres Database that declares a server connection (a `connection.url` or a Cloudflare binding) fails with `DATABASE_MISSING_CONNECTION` when that connection is empty, as `driver: 'node-postgres'` does since vite-hub/vitehub#6105. Or postgres.js gets a `driver` value of its own that turns the PGlite fallback off. PGlite runs only when asked for.

## Actual

```
[vitehub] Database "default": applied 20261205000000_init.
[vitehub] Database "default": migrations are up to date.
vitehub database migrate exit=0, .vitehub/data/database/pglite exists=true
BUG: migrate went green with no connection; it migrated a throwaway PGlite folder.
 ELIFECYCLE  Command failed with exit code 1.
```

`runsOnPglite()` in `dist/postgres-env-*.js` is `driver === "pglite" || driver === void 0 && !url?.trim() && !readPostgresEnvKey(env)`. postgres.js is the `driver: undefined` case, and `PostgresDatabaseDriver` is `"drizzle-postgres" | "node-postgres" | "pglite"`, so a postgres.js Database cannot opt out. `drizzle-postgres` opts out but fails Cloudflare builds with `DATABASE_DRIVER_HOST_UNSUPPORTED`.

## Control

Add `driver: 'node-postgres'` to `server/databases/default.ts` (`pg` need not be installed):

```
[DATABASE_MISSING_CONNECTION] The database "default" has no connection. It needs `connection.url` or PG* environment variables such as `PGHOST`, because `driver: "node-postgres"` turns the PGlite fallback off.
vitehub database migrate exit=1, .vitehub/data/database/pglite exists=false
```
