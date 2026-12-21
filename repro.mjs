import { execFileSync, spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { setTimeout as sleep } from 'node:timers/promises'

const url = 'http://127.0.0.1:4555/api/limited'
const driver = () =>
  readFileSync('.vitehub/nitro/rate-limit/plugin.ts', 'utf8').match(/"driver":"([^"]+)"/)[1]
const status = () => fetch(url).then((res) => res.status, () => 0)
const report = async (when) => {
  const code = await status()
  console.log(`${when}: HTTP ${code}, .vitehub driver "${driver()}"`)
  return code
}

const dev = spawn('node_modules/.bin/nuxt', ['dev', '--port', '4555', '--host', '127.0.0.1'], {
  detached: true,
  stdio: 'ignore',
})
try {
  for (let i = 0; i < 90 && (await status()) !== 200; i++) await sleep(1000)
  await report('fresh dev server')
  execFileSync('node_modules/.bin/vitest', ['run'], { stdio: 'ignore' })
  await sleep(5000)
  process.exitCode = (await report('after `vitest run`')) === 200 ? 0 : 1
} finally {
  process.kill(-dev.pid)
}
