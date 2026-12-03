# Repro: `nuxt-better-auth` codemod refuses an app over a `$production` key and a package layer that hold no auth settings

`fixture/` is a `@nuxtjs/better-auth` app with a `$production` key (route rules only) and `extends: ['@acme/ui-layer']` (a layer published as a package). Neither holds auth settings, yet the codemod refuses the app for each, and names only one per run.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/6109 |
| `@vite-hub/codemods` | 0.7.0 |
| `node` / `pnpm` | 24.20.0 / 9.15.4 |

## Run it

```bash
pnpm repro
```

No install needed: `repro.mjs` copies `fixture/` to a temp dir three times and runs `npx -y @vite-hub/codemods@0.7.0 nuxt-better-auth <dir>` on each copy:

1. the fixture as is
2. without the `extends` entry
3. control: without the `extends` entry and without `$production`

It fails when run 1 or 2 is refused.

## Expected

Runs 1 and 2 migrate the app like the control does. A `$production` key with no auth settings and a package layer do not change the Auth policy the codemod migrates. If the codemod must refuse, it names every blocker in one run.

## Actual

```txt
=== 1. package layer + $production
Error: nuxt.config.ts:3: The codemod cannot verify the Auth configuration of this extends entry. Migrate Auth by hand.
Fix: Change the file, the option, or the argument that the message names, then run the codemod again. Add `--dry-run` to see the edits before it writes them.

=== 2. $production only
Error: nuxt.config.ts:4: Nuxt environment override $production can change the Auth policy. Migrate Auth by hand for each environment.
Fix: Change the file, the option, or the argument that the message names, then run the codemod again. Add `--dry-run` to see the edits before it writes them.

=== 3. control: neither
nuxt-better-auth: moved 1 Auth config to server/auth.ts and 0 auth route rules to page meta, host "node".

Files changed (4):
  nuxt.config.ts

FAIL: the codemod refuses an app whose package layer and $production key hold no auth settings, and names one blocker per run.
```

Run 1 names only the `extends` entry. The `$production` refusal shows up only after that entry is gone.

## Control

Run 3: remove both the `extends` entry and `$production`, and the codemod migrates the app.
