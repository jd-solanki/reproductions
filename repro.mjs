// Runs the nuxt-better-auth codemod three times, each on a fresh copy of fixture/:
//   1. as is: `extends: ['@acme/ui-layer']` and a `$production` key, neither with auth settings
//   2. without the package layer: only the `$production` key is left
//   3. control: without both
// Fails when run 1 or 2 is refused.
import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const codemods = '@vite-hub/codemods@0.7.0'

function run(label, edit) {
  const dir = mkdtempSync(join(tmpdir(), 'nba-'))
  cpSync('fixture', dir, { recursive: true })
  const config = join(dir, 'nuxt.config.ts')
  writeFileSync(config, edit(readFileSync(config, 'utf8')))
  console.log(`\n=== ${label}`)
  try {
    const out = execFileSync('npx', ['-y', codemods, 'nuxt-better-auth', dir], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
    console.log(out.trim().split('\n').slice(0, 4).join('\n'))
    return true
  }
  catch (error) {
    console.log(`${error.stdout ?? ''}${error.stderr ?? ''}`.split('\n').filter(l => !l.startsWith('npm warn')).join('\n').trim())
    return false
  }
}

const withoutLayer = code => code.replace(/ *\/\/ A layer[^\n]*\n *extends: [^\n]*\n/, '')
const withoutOverride = code => code.replace(/ *\/\/ An environment override[\s\S]*?\n {2}\},\n/, '')

const results = [
  run('1. package layer + $production', code => code),
  run('2. $production only', withoutLayer),
  run('3. control: neither', code => withoutOverride(withoutLayer(code))),
]

if (!results[2]) {
  console.log('\nThe control is refused too, so this repro shows nothing.')
  process.exit(2)
}
if (!results[0] || !results[1]) {
  console.log('\nFAIL: the codemod refuses an app whose package layer and $production key hold no auth settings, and names one blocker per run.')
  process.exit(1)
}
console.log('\nPASS')
