// Runs the built Worker in local workerd (real ViteHubRateLimit Durable Object), sends 5 requests
// at ~:55 and 5 more at ~:01 of the next minute, and fails when more than 5 pass within 60 s.
import { spawn } from 'node:child_process'
import { rmSync } from 'node:fs'
import { setTimeout as sleep } from 'node:timers/promises'

const LIMIT = 5
const WINDOW_MS = 60_000
const PORT = 8799
const BASE = `http://127.0.0.1:${PORT}`
const STATE = '.wrangler/repro-state'

rmSync(STATE, { recursive: true, force: true })
const wrangler = spawn('pnpm', ['exec', 'wrangler', 'dev', '--config', '.output/server/wrangler.json', '--ip', '127.0.0.1', '--port', String(PORT), '--persist-to', STATE], { stdio: ['ignore', 'pipe', 'pipe'] })
let log = ''
wrangler.stdout.on('data', (d) => { log += d })
wrangler.stderr.on('data', (d) => { log += d })
const stop = () => wrangler.kill('SIGTERM')
process.on('exit', stop)

// Readiness probes hit a route without a Rate Limit so they spend no slot.
async function ready() {
  for (let i = 0; i < 120; i++) {
    try {
      await fetch(`${BASE}/ready-probe`)
      return
    }
    catch {}
    if (wrangler.exitCode !== null) break
    await sleep(500)
  }
  console.error(log)
  throw new Error('wrangler dev did not start')
}

function nextAt(second, afterMs = Date.now()) {
  const minute = Math.floor(afterMs / 60_000) * 60_000
  let at = minute + second * 1000
  while (at <= afterMs) at += 60_000
  return at
}

const results = []
async function burst(count = LIMIT) {
  for (let i = 0; i < count; i++) {
    const t = Date.now()
    const res = await fetch(`${BASE}/api/limited`)
    results.push({ t, status: res.status })
    console.log(`${new Date(t).toISOString()}  ${res.status}`)
  }
}

await ready()
const first = nextAt(55)
console.log(`waiting for ${new Date(first).toISOString()} (limit ${LIMIT} per 1m, key "k")`)
await sleep(first - Date.now())
await burst()
await sleep(nextAt(1) - Date.now())
// One past the limit shows the Durable Object does enforce it within one clock minute.
await burst(LIMIT + 1)

const allowed = results.filter((r) => r.status === 200)
let worst = []
for (const a of allowed) {
  const inWindow = allowed.filter((b) => b.t >= a.t && b.t - a.t < WINDOW_MS)
  if (inWindow.length > worst.length) worst = inWindow
}
const span = worst.length ? ((worst.at(-1).t - worst[0].t) / 1000).toFixed(1) : '0'
console.log(`\nallowed ${allowed.length}/${results.length}; most allowed within 60 s: ${worst.length} (in ${span} s), limit ${LIMIT}`)
stop()
if (worst.length > LIMIT) {
  console.log(`FAIL: ${worst.length} requests allowed within 60 s, limit is ${LIMIT}`)
  process.exit(1)
}
console.log('PASS')
