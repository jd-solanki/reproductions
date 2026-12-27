# Repro: `deleteUnusedMcpClients()` never deletes unused clients once `limit` clients are in use

A Better Auth instance with `mcpOAuth()` on in-memory SQLite holds 500 old OAuth clients with a consent, then 10 old ones without a consent or a token. `deleteUnusedMcpClients()` runs 20 times with its default `limit` of 500. Every call returns `{ deleted: 0 }` without an error, and the 10 unused clients stay.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/8350 |
| `@vite-hub/auth` | 0.17.1 |
| `better-auth` / `@better-auth/oauth-provider` | 1.7.32 |
| `node` / `pnpm` | 24.15.0 / 9.15.4 |

## Run it

```bash
pnpm install
pnpm repro
```

## Expected

The 10 unused clients are deleted, however many clients are in use.

## Actual

```
500 in use, 10 unused; deleted per call: 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0; left: { used: 500, unused: 10 }
✖ 500 clients in use, as many as the default limit
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected

    {
  +   unused: 10,
  -   unused: 0,
      used: 500
    }
```

The function reads `limit` clients older than `olderThan`, without a sort, and only then skips those in use. The clients in use stay in the table, so the next call reads the same ones again.

The clients in use are the older ones here, and come first by ID, date and insertion. Unused clients that the database returns within the first `limit` rows are deleted.

## Control

One client fewer in use, 499, is green. The same command runs it. Each call then has room for one unused client:

```
499 in use, 10 unused; deleted per call: 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0; left: { used: 499, unused: 0 }
✔ control: 499 clients in use, one below the default limit
```
