// Starts the dev server, signs up a user, calls GET /api/me (which runs `requireAuth(event)`), and reads
// that request's wide event with `vitehub logs list --json`. Exits 1 when the event does not name the user.
import { spawn, spawnSync } from 'node:child_process'

// None of these returns "the session this request already read, if any" without a lookup of its own.
console.log(`vite-hub/auth/server exports: ${Object.keys(await import('vite-hub/auth/server')).join(', ')}`)

const base = 'http://localhost:3000'
const server = spawn('pnpm', ['dev'], { stdio: ['ignore', 'pipe', 'inherit'], detached: true })
server.stdout.resume()
const stop = () => { try { process.kill(-server.pid, 'SIGTERM') } catch {} }

async function waitForServer() {
  for (let i = 0; i < 120; i++) {
    try {
      await fetch(`${base}/api/auth/ok`)
      return
    } catch {
      await new Promise(resolve => setTimeout(resolve, 500))
    }
  }
  throw new Error('dev server did not start')
}

try {
  await waitForServer()

  const signUp = await fetch(`${base}/api/auth/sign-up/email`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: base },
    body: JSON.stringify({ name: 'Ada', email: `ada-${Date.now()}@example.com`, password: 'correct-horse-battery-staple' }),
  })
  const { user } = await signUp.json()
  const cookie = signUp.headers.getSetCookie().map(value => value.split(';')[0]).join('; ')

  const me = await fetch(`${base}/api/me`, { headers: { cookie } })
  console.log(`GET /api/me -> ${me.status} ${await me.text()}`)
  if (me.status !== 200) throw new Error('GET /api/me must answer 200 for the check to mean anything')

  // Evlog emits the wide event after the response.
  await new Promise(resolve => setTimeout(resolve, 1000))
  const list = spawnSync('pnpm', ['exec', 'vitehub', 'logs', 'list', '--json'], { encoding: 'utf8' })
  const event = JSON.parse(list.stdout).page.entries.find(entry => entry.data.path === '/api/me')?.data
  console.log('Wide event of GET /api/me:')
  console.log(JSON.stringify(event, null, 2))

  const named = JSON.stringify(event ?? {}).includes(user.id)
  console.log(`signed-in user ${user.id} named on the wide event: ${named}`)
  if (!named) {
    console.error('BUG: requireAuth(event) resolved the session, but the wide event does not name the user.')
    process.exitCode = 1
  }
} finally {
  stop()
}
