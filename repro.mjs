// Runs `vitehub database migrate` with no DATABASE_URL and no PG* variables, as a CI job does when
// the secret is missing. Exits 1 when migrate succeeds anyway, against a local PGlite folder.
import { spawnSync } from 'node:child_process'
import { existsSync, rmSync } from 'node:fs'

const pgliteDir = '.vitehub/data/database/pglite'
rmSync('.vitehub', { recursive: true, force: true })

const env = { ...process.env }
for (const name of Object.keys(env)) {
  if (name === 'DATABASE_URL' || name === 'CLOUDFLARE_HYPERDRIVE_ID' || name.startsWith('PG')) delete env[name]
}

const { status } = spawnSync('vitehub', ['database', 'migrate'], { env, stdio: 'inherit' })
console.log(`vitehub database migrate exit=${status}, ${pgliteDir} exists=${existsSync(pgliteDir)}`)

if (status === 0) {
  console.error('BUG: migrate went green with no connection; it migrated a throwaway PGlite folder.')
  process.exit(1)
}
