import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { test } from 'node:test'

async function requestLimited(errorHandler, output) {
  execFileSync('pnpm', ['exec', 'nitro', 'build'], {
    env: { ...process.env, EVLOG_ERROR_HANDLER: String(errorHandler) },
    stdio: 'pipe',
  })
  const { default: app } = await import(`./${output}/server/index.mjs`)
  const response = await app.fetch(new Request('http://localhost/api/limited'))
  return { status: response.status, retryAfter: response.headers.get('retry-after') }
}

test('evlog\'s error handler keeps Retry-After', async () => {
  assert.deepEqual(await requestLimited(true, '.output'), { status: 429, retryAfter: '60' })
})

test('control: Nitro\'s own error handler keeps Retry-After', async () => {
  assert.deepEqual(await requestLimited(false, '.output-control'), { status: 429, retryAfter: '60' })
})
