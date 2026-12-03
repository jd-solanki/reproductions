// Copies fixture/ to a temp dir, runs the nuxthub codemod on apps/web, and fails when the
// report says nothing about the layer the app extends by package name.
import { execSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = join(mkdtempSync(join(tmpdir(), 'nuxthub-layer-')), 'monorepo')
cpSync(new URL('./fixture', import.meta.url), root, { recursive: true })

const app = join(root, 'apps/web')
const report = execSync('npx -y @vite-hub/codemods@0.7.0 nuxthub .', { cwd: app, encoding: 'utf8' })
const layerImport = readFileSync(join(root, 'packages/layer/server/api/notes.get.ts'), 'utf8').split('\n')[0]

console.log(report.split('\n').filter(line => /schema|server\/db|layer/.test(line)).join('\n'))
console.log(`\npackages/layer/server/api/notes.get.ts: ${layerImport}`)

if (!report.includes('packages/layer')) {
  console.error('\nFAIL: the report never names packages/layer, its server/db/schema.ts, or its @nuxthub/db import')
  process.exit(1)
}
console.log('\nPASS: the report names the layer')
