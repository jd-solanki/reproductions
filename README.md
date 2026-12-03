# Repro: the nuxthub codemod rewrites `blob.delete()` to `blob.del()`, which ViteHub Blob does not have

`fixture/` is a NuxtHub 0.10 app with Blob on and one server route that calls `blob.delete('a.txt')` and `blob.del('b.txt')`. After `@vite-hub/codemods nuxthub`, both calls read `blob.del(...)`, and `@vite-hub/blob` 0.7.0 only has `delete()`.

| | |
| --- | --- |
| Upstream | https://github.com/vite-hub/vitehub/issues/6112 |
| `@vite-hub/codemods` | 0.7.0 |
| `@vite-hub/blob` | 0.7.0 |
| `node` / `pnpm` | 24.20.0 / 9.15.4 |

## Run it

```bash
pnpm install
pnpm repro
```

`pnpm repro` copies `fixture/` to a temp dir, runs `npx @vite-hub/codemods@0.7.0 nuxthub` on it, prints the migrated route, then type-checks it against the published `@vite-hub/blob` types. The `vite-hub/blob` import points at `@vite-hub/blob` (which it re-exports) and the Nitro import is stubbed, so the app's own dependencies need no install.

## Expected

The migrated route calls `blob.delete(...)`, and the type check passes.

## Actual

```txt
--- server/api/files.delete.ts after the codemod
import { defineHandler } from 'nitro/h3'
import { blob } from 'vite-hub/blob'

export default defineHandler(async () => {
  const [error] = await blob.del('a.txt')
  if (error) throw error
  const [blobError] = await blob.del('b.txt')
  if (blobError) throw blobError
  return { ok: true }
})

check.ts(5,30): error TS2339: Property 'del' does not exist on type 'BlobStorage'.
check.ts(7,34): error TS2339: Property 'del' does not exist on type 'BlobStorage'.
FAIL: the migrated route does not type-check against @vite-hub/blob 0.7.0
```

## Control

Replace `blob.del(` with `blob.delete(` in the generated `check.ts` and run `pnpm exec tsc -p .`: it passes.
