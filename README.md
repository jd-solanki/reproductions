# Repro: `requireAuth()` and `useAuth()` reject the event of `nuxt/server`'s `defineHandler`

A Nuxt app with `vite-hub/nuxt` and `@vite-hub/auth` has one route,
`server/api/me.get.ts`, written with `defineHandler` from `nuxt/server`. Passing its `event`
to `requireAuth()` or `useAuth()` from `vite-hub/auth/server` fails the type check.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/6117 |
| `vite-hub` / `@vite-hub/auth` | 0.7.0 |
| `nuxt` | 4.7.1 |
| `better-auth` | 1.7.29 |
| `node` / `pnpm` | 24.20.0 / 11.8.0 |

## Run it

```bash
pnpm install
pnpm typecheck
```

## Expected

`nuxt typecheck` passes: `requireAuth(event)` and `useAuth(event)` accept the event of the
handler that Nuxt documents for server routes.

## Actual

```
$ nuxt typecheck
server/api/me.get.ts(5,38): error TS2345: Argument of type 'RequestEvent' is not assignable to parameter of type 'AuthRequestInput'.
  Type 'RequestEvent' is missing the following properties from type 'AuthRequest': body, headers, method, signal
server/api/me.get.ts(6,24): error TS2345: Argument of type 'RequestEvent' is not assignable to parameter of type 'AuthRequestInput | undefined'.
  Type 'RequestEvent' is missing the following properties from type 'AuthRequest': body, headers, method, signal
```

`AuthRequestInput` is `AuthRequest | ViteHubContext`. `nuxt/server`'s `RequestEvent` is
neither a `Request` nor typed with the `~standard` properties of `ViteHubContext`.

## Control

Either change turns it green:

- Import `defineHandler` from `h3` instead of `nuxt/server`.
- Pass `event.req` instead of `event`.
