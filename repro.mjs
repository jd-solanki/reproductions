// Starts the dev server and signs up a user. Exits 1 when the sign-up fails.
import { spawn } from 'node:child_process'

const base = 'http://localhost:3000'
const server = spawn('pnpm', ['dev'], { stdio: 'inherit', detached: true })

async function waitForServer() {
  for (let i = 0; i < 120; i++) {
    try {
      return await fetch(base)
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
    body: JSON.stringify({ name: 'Ada', email: `ada-${Date.now()}@example.com`, password: 'correct-horse-battery-staple' }),
  })
  console.log(`POST /api/auth/sign-up/email -> ${signUp.status} ${(await signUp.text()).slice(0, 600)}`)
  if (!signUp.ok) process.exitCode = 1
} finally {
  process.kill(-server.pid, 'SIGTERM')
}
