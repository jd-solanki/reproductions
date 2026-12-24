// Builds the app, runs the built Worker locally in workerd with `wrangler dev`,
// and fails when the route that imports `ws` does not answer 200.
import { execSync, spawn } from 'node:child_process'

const url = 'http://127.0.0.1:8797/api/ws'

execSync('pnpm build', { stdio: 'inherit' })

const wrangler = spawn(
  'pnpm',
  ['exec', 'wrangler', 'dev', '-c', '.output/server/wrangler.json', '--port', '8797'],
  { stdio: ['ignore', 'pipe', 'pipe'], detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } },
)
let log = ''
wrangler.stdout.on('data', d => (log += d))
wrangler.stderr.on('data', d => (log += d))

const sleep = ms => new Promise(r => setTimeout(r, ms))
let res
let body
try {
  for (let i = 0; !log.includes('Ready on'); i++) {
    if (i > 60) throw new Error(`wrangler did not start:\n${log}`)
    await sleep(500)
  }
  res = await fetch(url)
  body = await res.text()
  // Let wrangler print the error the request caused.
  await sleep(1000)
}
finally {
  process.kill(-wrangler.pid, 'SIGTERM')
}

console.log(`\nGET /api/ws -> ${res.status} ${body}`)
if (res.status !== 200) {
  console.error(log.replace(/\x1B\[[0-9;]*m/g, '').split('\n').slice(log.split('\n').findIndex(l => l.includes('Ready on')) + 1).join('\n'))
  console.error('FAIL: the route that imports `ws` does not load.')
  process.exit(1)
}
console.log('PASS')
