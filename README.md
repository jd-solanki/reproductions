# Repro: two identical invitations sent at the same time are both created

One owner calls `/organization/invite-member` twice at once for one address. Both answer 200, and the organization has two pending invitations for that address.

| | |
| --- | --- |
| Upstream | https://github.com/better-auth/better-auth/issues/13370 |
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

One call answers 200. The other answers 400 `USER_IS_ALREADY_INVITED_TO_THIS_ORGANIZATION`.

## Actual

```
one after the other: 200 and 400, pending invitations: 1
at the same time: two pending invitations in 19 of 20 tries
BUG: one address has two pending invitations to one Organization.
```

## Control

The first line of the output: one after the other, the second call is refused.
