import { execFileSync, spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { setTimeout as sleep } from 'node:timers/promises'

const port = await new Promise((resolve) => {
  const server = createServer().listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    server.close(() => resolve(port))
  })
})

const upload = () =>
  fetch(`http://127.0.0.1:${port}/api/upload`).then(
    async (res) => ({ status: res.status, error: res.ok ? '' : await res.json().then((e) => `${e.code}: ${e.why}`, () => 'not JSON') }),
    () => ({ status: 0, error: 'no answer' }),
  )
const report = async (when) => {
  const { status, error } = await upload()
  const hasPrivate = readFileSync('.vitehub/nitro/blob/runtime.mjs', 'utf8').includes('"private"')
  console.log(`${when}: HTTP ${status}, "private" in .vitehub/nitro/blob/runtime.mjs: ${hasPrivate}`)
  if (status !== 200) console.log(error)
  return status
}

const dev = spawn('node_modules/.bin/nuxt', ['dev', '--port', port, '--host', '127.0.0.1'], {
  detached: true,
  stdio: ['ignore', 'ignore', process.env.DEBUG ? 'inherit' : 'ignore'],
})
try {
  for (let i = 0; i < 90 && (await upload()).status !== 200; i++) await sleep(1000)
  if ((await report('fresh dev server')) !== 200) throw new Error('The dev server never worked')
  execFileSync('node_modules/.bin/vitest', ['run'], { stdio: 'ignore' })
  await sleep(5000)
  process.exitCode = (await report('after `vitest run`')) === 200 ? 0 : 1
} finally {
  process.kill(-dev.pid)
}
