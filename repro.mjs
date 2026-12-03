import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// Migrate a fresh copy, so fixture/ stays a NuxtHub app.
const dir = mkdtempSync(join(tmpdir(), 'nuxthub-blob-del-'))
cpSync('fixture', dir, { recursive: true })
execFileSync('npx', ['-y', '@vite-hub/codemods@0.7.0', 'nuxthub', dir], { stdio: 'ignore' })

const route = readFileSync(join(dir, 'server/api/files.delete.ts'), 'utf8')
console.log(`--- server/api/files.delete.ts after the codemod\n${route}`)

// Type-check the migrated route against the published @vite-hub/blob types.
// vite-hub/blob re-exports `blob` from @vite-hub/blob; the Nitro import is stubbed so no app install is needed.
writeFileSync('check.ts', route
  .replace(/^import \{ defineHandler \} from 'nitro\/h3'$/m, 'const defineHandler = (handler: () => unknown) => handler')
  .replace(`'vite-hub/blob'`, `'@vite-hub/blob'`))
try {
  execFileSync('pnpm', ['exec', 'tsc', '-p', '.'], { stdio: 'inherit' })
} catch {
  console.error('FAIL: the migrated route does not type-check against @vite-hub/blob 0.7.0')
  process.exit(1)
}
console.log('OK: the migrated route type-checks')
