import { spawn, spawnSync } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'

// --limit shows what requests do once Postgres has no free connection.
const limit = process.argv.includes('--limit')
const preset = process.env.REPRO_PRESET || 'cloudflare_module'
const requests = limit ? 12 : 10
const maxConnections = limit ? 13 : 100
const timeoutMs = 60_000
const container = 'vitehub-dev-connection-leak-repro'
const origin = 'http://127.0.0.1:34571'

const docker = (...args) => spawnSync('docker', args, { encoding: 'utf8' })
const psql = (query) => {
  const run = docker('exec', container, 'psql', '-U', 'postgres', '-d', 'app', '-Atc', query)
  if (run.status !== 0) throw new Error(`psql failed: ${run.stderr}`)
  return run.stdout.trim()
}
const connections = () => Number(psql(`select count(*) from pg_stat_activity where usename = 'app'`))

let dev
let devLog = ''
let ownsContainer = false
function cleanUp() {
  // The process group, because `nuxt dev` starts children of its own.
  if (dev?.pid) try { process.kill(-dev.pid, 'SIGKILL') } catch {}
  if (ownsContainer) docker('rm', '--force', '--volumes', container)
}
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => process.exit(130))
process.on('exit', cleanUp)

async function waitFor(what, ready, seconds) {
  for (const end = Date.now() + seconds * 1000; Date.now() < end; await sleep(500)) if (await ready()) return
  throw new Error(`${what} was not ready in ${seconds} s\n${devLog}`)
}

async function request(i) {
  const start = Date.now()
  const outcome = await fetch(`${origin}/api/query`, { signal: AbortSignal.timeout(timeoutMs) })
    .then(async (res) => `${res.status} ${(await res.text()).replace(/\s+/g, ' ').slice(0, 70)}`, (error) => error.name === 'TimeoutError' ? `no answer in ${timeoutMs / 1000} s` : `${error}`)
  if (limit) console.log(`request ${i}: ${outcome} (${Date.now() - start} ms), connections: ${connections()}`)
  else if (!outcome.startsWith('200')) throw new Error(`request ${i}: ${outcome}\n${devLog}`)
}

async function main() {
  if (docker('info').status !== 0) {
    console.error('This repro needs Docker. Install it or start it, then run `pnpm repro` again.')
    return 2
  }
  if (await fetch(origin).then(() => true, () => false)) throw new Error(`${origin} is in use`)

  const started = docker('run', '--detach', '--rm', '--name', container, '--publish', '127.0.0.1:54371:5432', '--env', 'POSTGRES_PASSWORD=postgres', '--env', 'POSTGRES_DB=app', 'postgres:17-alpine', '-c', `max_connections=${maxConnections}`)
  if (started.status !== 0) throw new Error(`docker run failed: ${started.stderr}`)
  ownsContainer = true
  await waitFor('Postgres', () => docker('exec', container, 'pg_isready', '-h', '127.0.0.1').status === 0, 60)
  // Not a superuser, so Postgres keeps its reserved connections for the counting query.
  psql(`create role app login password 'app'`)

  dev = spawn('node_modules/.bin/nuxt', ['dev', '--host', '127.0.0.1', '--port', '34571'], { detached: true, env: { ...process.env, NUXT_TELEMETRY_DISABLED: '1' } })
  for (const stream of [dev.stdout, dev.stderr]) stream.on('data', (chunk) => { devLog += chunk })
  await waitFor('nuxt dev', () => fetch(origin, { signal: AbortSignal.timeout(5000) }).then((res) => res.ok, () => false), 120)

  const before = connections()
  console.log(`preset ${preset}, max_connections ${maxConnections}`)
  console.log(`before: ${before} connections`)
  for (let i = 1; i <= requests; i++) await request(i)
  await sleep(3000)
  const after = connections()
  console.log(`after ${requests} sequential requests and 3 s idle: ${after} connections`)
  if (limit) console.log(`first Postgres error in the nuxt dev log: ${devLog.match(/PostgresError \[\w+\]:[^\n]*\n[^\n]*/)?.[0].replace(/\s+/g, ' ') ?? 'none'}`)

  // One client may keep its connection. One more per request is the leak.
  const leaked = after - before > 1
  console.log(leaked ? 'BUG: connections grow with the number of requests.' : 'OK: connections do not grow with the number of requests.')
  return leaked ? 1 : 0
}

process.exit(await main().catch((error) => {
  console.error(error)
  return 2
}))
