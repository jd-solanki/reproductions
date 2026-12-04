# Repro: a route guarded by `requireAuth()` gets a wide event that does not name the signed-in user

A Vite app with ViteHub Auth (email and password) and Logs (`vitehub({ logs: true })`, which registers evlog). `GET /api/me` calls `requireAuth(event)`, so the session is already read, yet that request's wide event has no user ID, and no public export returns the session the request already read.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/6262 |
| `vite-hub` / `@vite-hub/auth` | 0.8.0 |
| `better-auth` / `evlog` / `nitro` | 1.7.29 / 2.39.0 / 3.0.261103-rc |
| `node` / `pnpm` | 24.20.0 / 9.15.4 |

## Run it

```bash
pnpm install
pnpm repro
```

`repro.mjs` starts `vite` on port 3000, signs up a user, calls `GET /api/me` with the session cookie, reads the request's event with `vitehub logs list --json`, and exits 1 when the event does not contain the user's ID.

## Expected

The wide event of `GET /api/me` names the user the handler resolved, for example `user: { id, role, impersonatedBy }` (or `auth: { outcome: "success", userId }`, as Better Auth's own endpoints get), with no second session lookup. Either:

- `requireAuth()` / `withAuth()` (and the other guards) set the user on the evlog wide event when evlog is registered, or
- a public accessor returns the session this request already read, or `undefined` when nothing read it, without a lookup of its own, so an app middleware can set the fields after `next()`.

## Actual

```
vite-hub/auth/server exports: AbilityError, aggregateAuthEvents, authMiddleware, can, checkAuthMember, createAuthHandler, default, getAuthConsoleForRequest, getAuthEvents, handleAuth, hasAuthMembers, listAuthEvents, requireAbility, requireAuth, requireAuthorization, requireCaller, signOut, useAuth, withAnonymousAuthorization, withAuth, withAuthorization
GET /api/me -> 200 {"id":"HsiTp82fZFnG6LXQSZbA4zIQPedUmxpk"}
Wide event of GET /api/me:
{
  "method": "GET",
  "path": "/api/me",
  "requestId": "5919f73d-800a-43c0-aaf8-62d08d042134",
  "status": 200,
  "durationMs": 3,
  "duration": "3ms",
  "timestamp": "2026-12-04T20:44:53.828Z",
  "level": "info",
  "service": "app",
  "environment": "development"
}
signed-in user HsiTp82fZFnG6LXQSZbA4zIQPedUmxpk named on the wide event: false
BUG: requireAuth(event) resolved the session, but the wide event does not name the user.
 ELIFECYCLE  Command failed with exit code 1.
```

The sign-up request's event in the same list does carry `auth: { path: "/sign-up/email", outcome: "success", userId }`: `setAuthOutcome()` in `dist/auth-instance-*.js` runs for Better Auth's endpoints and for guard refusals, not when a guard passes.

Auth already caches the session per request (`readRequestSession()` and its `sessionReads` WeakMap in `dist/server-*.js`), but nothing public exposes it. Calling `requireAuth(event)` again from a middleware after `next()` would hit that cache on guarded routes, but on every other route it reads the session anew, and for a signed-out request it refuses and writes `auth: { outcome: "refused" }` onto the event.

## Control

Set the field in the route itself, which every guarded route then has to repeat:

```ts
const { user } = await requireAuth(event)
useLogger(event).set({ user: { id: user.id } }) // from 'evlog/nitro/v3'
```

```
signed-in user AZvI6cQJ3o8Uxk0YABpAMZaXPZPpJ8S7 named on the wide event: true
```
