# Repro: a module registered by a Layer loses its config types under strict pnpm, so `nuxt typecheck` passes on a typo

The app extends a local Layer (`layers/base`, a workspace package) that depends on `@nuxtjs/color-mode` and lists it in its `modules`. The app sets a misspelt option, `colorMode.classSufix`, and `nuxt typecheck` exits 0 because the `colorMode` key's types never load.

| | |
| --- | --- |
| Upstream | https://github.com/nuxt/nuxt/issues/37653 |
| `nuxt` | 4.7.1 (`vue-tsc` 3.4.3, `typescript` 6.0.3) |
| `node` / `pnpm` | 24.15.0 / 12.30.1 |

## Run it

```bash
pnpm install
pnpm typecheck
```

## Expected

`nuxt typecheck` fails on the typo, as it does when the module is installed at the app's root:

```
nuxt.config.ts(5,5): error TS2561: Object literal may only specify known properties, but 'classSufix' does not exist in type 'Partial<{ preference: string; fallback: string; globalName: string; componentName: string; classPrefix: string; classSuffix: string; ...'. Did you mean to write 'classSuffix'?
```

## Actual

```
$ pnpm typecheck
$ nuxt typecheck
$ echo $?
0
```

Nuxt writes the module into the generated types by bare package name: `/// <reference types="@nuxtjs/color-mode" />` in `.nuxt/nuxt.d.ts` and `.nuxt/nuxt.node.d.ts`, and `typeof import("@nuxtjs/color-mode")` for the `colorMode` key in `.nuxt/types/modules.d.ts`. A bare name resolves from `.nuxt`, and under pnpm's default isolated layout only the Layer can see `@nuxtjs/color-mode`, so neither resolves. `typeof import(...)` of an unresolved module is `any`, so the `colorMode` key accepts anything.

TypeScript says nothing because `.nuxt/tsconfig.node.json` sets `skipLibCheck: true`. With it off, the failures show:

```
$ pnpm vue-tsc -p .nuxt/tsconfig.node.json --noEmit --skipLibCheck false
.nuxt/nuxt.node.d.ts(1,23): error TS2688: Cannot find type definition file for '@nuxtjs/color-mode'.
.nuxt/types/modules.d.ts(4,65): error TS2307: Cannot find module '@nuxtjs/color-mode' or its corresponding type declarations.
.nuxt/types/modules.d.ts(12,34): error TS2307: Cannot find module '@nuxtjs/color-mode' or its corresponding type declarations.
```

## Control

Make the module resolvable from the app's root, and `pnpm typecheck` fails with the TS2561 above. Either change works:

```bash
pnpm add @nuxtjs/color-mode@4.2.0
```

or `publicHoistPattern: ['@nuxtjs/color-mode']` in `pnpm-workspace.yaml`. Delete `.nuxt` before each rerun (`rm -rf .nuxt && pnpm nuxt prepare`): `nuxt typecheck` builds incrementally from `.nuxt/cache/typecheck/*.tsbuildinfo`, and a stale cache can report the previous result.
