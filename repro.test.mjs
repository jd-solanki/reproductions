import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { deleteUnusedMcpClients, mcpOAuth } from '@vite-hub/auth/mcp'
import { betterAuth } from 'better-auth'
import { getMigrations } from 'better-auth/db/migration'

const unusedCount = 10
const calls = 20

/** Calls the cleanup with its default limit, and returns what each call deleted and what is left. */
async function cleanUp({ inUse }) {
  const database = new DatabaseSync(':memory:')
  const auth = betterAuth({
    baseURL: 'http://localhost:3000',
    secret: 'a-test-secret-of-at-least-32-characters',
    database,
    plugins: mcpOAuth({ resource: 'http://localhost:3000/mcp', loginPage: '/login' }),
  })
  await (await getMigrations(auth.options)).runMigrations()

  const { adapter } = await auth.$context
  const user = await adapter.create({
    model: 'user',
    data: {
      name: 'Ada',
      email: 'ada@example.com',
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  })

  // The clients in use are the older ones. IDs, dates and insertion all follow one order, so the
  // rows come back in that order whichever of them the database reads by.
  const twoDaysAgo = Date.now() - 2 * 24 * 60 * 60 * 1000
  for (let i = 0; i < inUse + unusedCount; i++) {
    const used = i < inUse
    const id = String(i).padStart(4, '0')
    const clientId = `${id}-${used ? 'used' : 'unused'}`
    await adapter.create({
      model: 'oauthClient',
      forceAllowId: true,
      data: {
        id,
        clientId,
        redirectUris: ['http://127.0.0.1:4000/callback'],
        createdAt: new Date(twoDaysAgo + i * 1000),
      },
    })
    if (used)
      await adapter.create({
        model: 'oauthConsent',
        data: {
          clientId,
          userId: user.id,
          scopes: ['openid'],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      })
  }

  const deleted = []
  for (let i = 0; i < calls; i++) {
    const [error, result] = await deleteUnusedMcpClients({ auth })
    if (error) throw error
    deleted.push(result.deleted)
  }

  const count = (kind) =>
    database.prepare('SELECT count(*) AS n FROM oauthClient WHERE clientId LIKE ?').get(`%-${kind}`).n
  const outcome = { used: count('used'), unused: count('unused') }
  console.log(`${inUse} in use, ${unusedCount} unused; deleted per call: ${deleted.join(' ')}; left:`, outcome)
  return outcome
}

test('control: 499 clients in use, one below the default limit', async () => {
  assert.deepEqual(await cleanUp({ inUse: 499 }), { used: 499, unused: 0 })
})

test('500 clients in use, as many as the default limit', async () => {
  assert.deepEqual(await cleanUp({ inUse: 500 }), { used: 500, unused: 0 })
})
