# Repro: role changes fail in an organization whose Customer came from a guest checkout

A guest checkout makes a Customer whose owner member has no `external_id`. The app then links that
Customer to the new Better Auth organization. The next role change there throws, because
`@polar-sh/better-auth` needs the owner's `external_id`, and the API has no way to set it on an
existing member.

| | |
| --- | --- |
| Upstream | Reported through Polar's dashboard on 2026-12-19. Polar has no public issue tracker, so there is no URL |
| `@polar-sh/better-auth` | 3.0.2 |
| `@polar-sh/sdk` | 1.6.0 |
| `better-auth` | 1.7.30 |
| `node` / `pnpm` | 24.15.0 / 9.15.4 |

`repro.mjs` replaces `fetch` with a stub of the Polar API, so it needs no token. This was not run
against the sandbox. The stub follows the server code:

- [`MemberUpdate`](https://github.com/polarsource/polar/blob/5fc643cc75b9bedea2ae090302874200ad71a992/server/polar/member/schemas.py#L85)
  takes `name`, `email` and `role`, and no `external_id`.
- [Updating a Customer](https://github.com/polarsource/polar/blob/5fc643cc75b9bedea2ae090302874200ad71a992/server/polar/customer/service.py#L604)
  with `type` and `external_id` leaves its owner member as it is.
- [Creating a member](https://github.com/polarsource/polar/blob/5fc643cc75b9bedea2ae090302874200ad71a992/server/polar/member/service.py#L727)
  with the owner's email returns the existing member unchanged.

## Run it

```bash
pnpm install
pnpm test
```

## Expected

The role change answers `ok`.

## Actual

```text
Customer made by a guest checkout:    {
  answer: 'PolarOrganizationOwnerInvariantError: Cannot synchronize Polar owner for organization "qzz6e4sQ4IkPJMgJUQ6ZOKDX2DXHIrHJ": the current Polar owner has no external ID',
  savedRole: 'admin'
}
```

Better Auth has already saved the new role when the plugin throws.

## Control

The same role change passes when the plugin made the team Customer itself:

```text
control, Customer made by the plugin: { answer: 'ok', savedRole: 'admin' }
```
