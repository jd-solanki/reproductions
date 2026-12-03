// Copies fixture/ to a fresh temp dir, runs the nuxthub codemod there, and fails when
// $production.hub survives with no follow-up that names it.
import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const dir = mkdtempSync(join(tmpdir(), 'nuxthub-env-overrides-'))
cpSync(new URL('./fixture', import.meta.url), dir, { recursive: true })

const report = execFileSync('npx', ['-y', '@vite-hub/codemods@0.7.0', 'nuxthub', dir], { encoding: 'utf8' })
const config = readFileSync(join(dir, 'nuxt.config.ts'), 'utf8')
const followUps = report.slice(report.indexOf('Manual follow-ups'), report.indexOf('Notes:'))

console.log(`--- nuxt.config.ts after the codemod\n${config}`)
console.log(`--- report\n${followUps}`)

const left = /\$production:\s*\{\s*hub:/.test(config)
const named = /\$production|hyperdriveId|bucketName|cloudflare-r2/.test(followUps)
if (left && !named) {
  console.error('FAIL: $production.hub is still in nuxt.config.ts, @nuxthub/core is gone, and no follow-up names it')
  process.exit(1)
}
console.log('PASS')
