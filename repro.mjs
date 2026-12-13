// Starts the dev server, signs up a user, and reads that request's wide event with
// `vitehub logs list --json`. Exits 1 when the field the Better Auth hook set is not on it.
import { spawn, spawnSync } from 'node:child_process'

const base = 'http://localhost:3917'
const server = spawn('pnpm', ['dev'], { stdio: ['ignore', 'pipe', 'inherit'], detached: true })
server.stdout.on('data', (chunk) => process.stdout.write(String(chunk).split('\n').filter((line) => line.includes('hook:')).map((line) => `${line}\n`).join('')))

async function waitForServer() {
  for (let i = 0; i < 120; i++) {
    try {
      await fetch(`${base}/api/auth/ok`)
      return
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500))
    }
  }
  throw new Error('dev server did not start')
}

try {
  await waitForServer()
  const signUp = await fetch(`${base}/api/auth/sign-up/email`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: base },
    body: JSON.stringify({
      name: 'Ada',
      email: `ada-${Date.now()}@example.com`,
      password: 'correct-horse-battery-staple',
    }),
  })
  console.log(`POST /api/auth/sign-up/email -> ${signUp.status}`)
  if (signUp.status !== 200) throw new Error('sign-up must answer 200 for the check to mean anything')

  // Evlog emits the wide event after the response.
  await new Promise((resolve) => setTimeout(resolve, 1000))
  const list = spawnSync('pnpm', ['exec', 'vitehub', 'logs', 'list', '--json'], { encoding: 'utf8' })
  const event = JSON.parse(list.stdout).page.entries.find(
    (entry) => entry.data.path === '/api/auth/sign-up/email',
  )?.data
  console.log(JSON.stringify(event, null, 2))
  if (!event) throw new Error('no wide event for the sign-up')

  if (event.fromHook !== true) {
    console.error('BUG: the field the hook set is not on the wide event.')
    process.exitCode = 1
  }
} finally {
  try { process.kill(-server.pid, 'SIGTERM') } catch {}
}
