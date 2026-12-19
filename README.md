# Repro: a user who is the only member of an organization cannot be deleted

With `experimental_organizationSync` on, `@polar-sh/better-auth` throws before Better Auth deletes
the user. The plugin looks for another owner to promote, and a one-person organization has none.

| | |
| --- | --- |
| Upstream | Reported through Polar's dashboard on 2026-12-19. Polar has no public issue tracker, so there is no URL |
| `@polar-sh/better-auth` | 3.0.2 |
| `@polar-sh/sdk` | 1.6.0 |
| `better-auth` | 1.7.30 |
| `node` / `pnpm` | 24.15.0 / 9.15.4 |

`repro.mjs` replaces `fetch` with a small stub of the Polar API, so it needs no token.

## Run it

```bash
pnpm install
pnpm test
```

## Expected

```text
sync on:           deleted
```

## Actual

```text
sync on:           PolarOrganizationOwnerInvariantError: Cannot synchronize Polar owner for organization "qrDHv6cJsL8OrlW9fvbgEca0Vt0A0dGG": Better Auth has no member with creator role "owner"
```

The user stays in the database.

## Control

The same delete passes with `experimental_organizationSync: { enabled: false }`:

```text
control, sync off: deleted
```
