# Repro: a Better Auth hook cannot reach the request's evlog logger

A Vite app with ViteHub Auth and `vitehub({ logs: true })`, which registers evlog. A Better Auth `after` hook reads the logger from `ctx.request` and sets a field. The logger is missing, so the field never reaches the wide event.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/6946 |
| `vite-hub` / `@vite-hub/auth` | 0.12.0 |
| `better-auth` / `evlog` / `nitro` | 1.7.30 / 2.39.0 / 3.0.261103-rc |
| `node` / `pnpm` | 24.15.0 / 9.15.4 |

## Run it

```bash
pnpm install
pnpm repro
```

`repro.mjs` starts `vite` on port 3917, signs up a user and reads that request's event with `vitehub logs list --json`.

## Expected

`getLogger({ req: ctx.request })` returns the request's logger, and the event carries `fromHook: true`.

## Actual

```
hook: request=true logger=false
POST /api/auth/sign-up/email -> 200
{
  "method": "POST",
  "path": "/api/auth/sign-up/email",
  "auth": { "path": "/sign-up/email", "outcome": "success", "userId": "kC5120UFOQUo51ljq0UXZjdUzJxGADVO" },
  "status": 200,
  ...
}
BUG: the field the hook set is not on the wide event.
```

## Control

In `node_modules/@vite-hub/auth/dist/auth-instance-*.js`, `addressedRequest()` builds a new `Request` to add the client address header, and the new one has no `context`. Copy it over and the repro passes:

```js
return Object.assign(new Request(request.url, init), { context: request.context })
```
