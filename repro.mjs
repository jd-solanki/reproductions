// Creates two Organizations with one slug: one after the other, then both at the same time.
// Exits 1 when the one that loses answers 500.
import { setup } from './setup.mjs'

const { database, post } = await setup()

async function createTwice(atOnce) {
  const slug = crypto.randomUUID()
  const create = () => post('/organization/create', { name: 'Acme', slug })
  const answers = atOnce ? await Promise.all([create(), create()]) : [await create(), await create()]
  return answers.map(({ status, body }) => [status, body?.code].filter(Boolean).join(' ')).sort()
}

console.log(`one after the other: ${(await createTwice(false)).join(' and ')}`)

// Better Auth prints the database error behind each 500: `duplicate key value violates unique
// constraint "organization_slug_key"`. Remove these two lines to see it.
const printError = console.error
console.error = () => {}

const tries = 20
let failed = 0
for (let i = 0; i < tries; i++) if ((await createTwice(true)).includes('500')) failed++
console.log(`at the same time: 500 with an empty body in ${failed} of ${tries} tries`)
await database.end()

if (failed) {
  printError('BUG: a taken slug answers 500, not ORGANIZATION_ALREADY_EXISTS.')
  process.exitCode = 1
}
