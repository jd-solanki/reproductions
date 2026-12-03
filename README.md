# Repro: `nuxt typecheck` fails when `server/auth.ts` uses a Nitro auto-import

A Nuxt app with `vite-hub/nuxt` and `@vite-hub/auth` calls a `server/utils/` helper by its
Nitro auto-import in `server/auth.ts`. `nuxt typecheck` fails with `Cannot find name`.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/6116 |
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

`nuxt typecheck` passes. `appName` is a Nitro auto-import from `server/utils/appName.ts`, and
the server project resolves it.

## Actual

```
$ nuxt typecheck
server/auth.ts(5,12): error TS2304: Cannot find name 'appName'.
```

Per project, only the shared one fails:

```bash
npx vue-tsc -p .nuxt/tsconfig.server.json --noEmit   # passes
npx vue-tsc -p .nuxt/tsconfig.shared.json --noEmit   # TS2304
```

`.nuxt/tsconfig.shared.json` includes `.vitehub/types.d.ts`, which references
`.vitehub/types/auth.d.ts`, which declares
`definition: typeof import("../../server/auth.js").default`. So the shared project type-checks
`server/auth.ts` and every file it imports, without Nitro's auto-import declarations.

## Control

Import the helper explicitly in `server/auth.ts` and the type check passes:

```ts
import { appName } from './utils/appName'
```
