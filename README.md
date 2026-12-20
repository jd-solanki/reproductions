# Repro: `nuxt generate` fails with `Cannot find package 'minimark'` from nuxt-ai-ready's Nuxt Content lookup

A Nuxt app on Nitro v3 with `@nuxt/content` v3, one content page and `nuxt-ai-ready`, installed with pnpm's default (strict) settings. nuxt-ai-ready's `#ai-ready-virtual/content-lookup.mjs` imports `minimark/stringify`, which nuxt-ai-ready declares in neither `dependencies` nor `peerDependencies`, so the prerender cannot resolve it from the app.

| | |
| --- | --- |
| Upstream | https://github.com/harlan-zw/nuxt-ai-ready/issues/302 |
| `nuxt-ai-ready` | 3.7.1 |
| `node` / `pnpm` | 24.15.0 / 12.30.1 |

## Run it

```bash
pnpm install
pnpm generate
```

## Expected

`pnpm generate` prerenders the site, including `/index.md` and `/llms-full.txt`, without the app listing `minimark` itself.

## Actual

```
● Prerendering routes

 WARN  #ai-ready-virtual/content-lookup.mjs (4:26) [UNRESOLVED_IMPORT] Could not resolve 'minimark/stringify' in #ai-ready-virtual/content-lookup.mjs
   ╭─[ #ai-ready-virtual/content-lookup.mjs:4:27 ]
   │
 4 │ import { stringify } from 'minimark/stringify'
   │                           ──────────┬─────────
   │                                     ╰─────────── Module not found, treating it as an external dependency
───╯


[env-runner] worker init failed: Cannot find package 'minimark' imported from /private/tmp/repro-wt/nuxt-ai-ready-minimark-undeclared--2026-12-20/.nuxt/prerender/_libs/@nuxt/content.mjs
Did you mean to import "minimark/dist/stringify.mjs"?

 ERROR  Cannot find package 'minimark' imported from /private/tmp/repro-wt/nuxt-ai-ready-minimark-undeclared--2026-12-20/.nuxt/prerender/_libs/@nuxt/content.mjs
Did you mean to import "minimark/dist/stringify.mjs"?

    at s._handleMessage (node_modules/.pnpm/env-runner@0.3.11/node_modules/env-runner/dist/_chunks/common-base-runner.mjs:3:4150)
    at Worker.<anonymous> (node_modules/.pnpm/env-runner@0.3.11/node_modules/env-runner/dist/_chunks/node-worker-runner.mjs:1:1224)

[ELIFECYCLE] Command failed with exit code 1.
```

## Control

Add `minimark` to the app's own dependencies (`pnpm add minimark@0.2.0`, the range `@nuxt/content` depends on): `pnpm generate` exits 0 and prerenders `/index.md` and `/llms-full.txt`.
