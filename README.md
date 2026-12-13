# Repro: creating two organizations with one slug at the same time answers 500

Two calls to `/organization/create` with the same slug run at once. The unique constraint on `slug` stops the second row, but the caller gets a 500 with an empty body.

| | |
| --- | --- |
| Upstream | https://github.com/better-auth/better-auth/issues/13371 |
| `better-auth` | 1.7.30 |
| Database | Postgres 18 (Docker), `pg` pool |
| `node` / `pnpm` | 24.15.0 / 9.15.4 |

## Run it

```bash
pnpm install
pnpm repro
```

Docker must be running. `docker compose down -v` removes the database.

## Expected

The call that loses answers 400 `ORGANIZATION_ALREADY_EXISTS`, as it does when the two run one after the other.

## Actual

```
one after the other: 200 and 400 ORGANIZATION_ALREADY_EXISTS
at the same time: 500 with an empty body in 16 of 20 tries
BUG: a taken slug answers 500, not ORGANIZATION_ALREADY_EXISTS.
```

## Control

The first line of the output.
