// Starts `nuxt dev`, waits until the server is ready, and fails when a warning below was printed.
import { spawn } from 'node:child_process'
import { stripVTControlCharacters } from 'node:util'

const WARNINGS = ['NUXT_B4029', 'preMerge']

const dev = spawn('node_modules/.bin/nuxt', ['dev'], {
  env: { ...process.env, PORT: '4951', HOST: '127.0.0.1' },
  detached: true,
})
let output = ''
dev.stdout.on('data', chunk => (output += chunk))
dev.stderr.on('data', chunk => (output += chunk))

const deadline = Date.now() + 90_000
while (!output.includes('Ready in') && Date.now() < deadline) await new Promise(r => setTimeout(r, 250))
const ready = output.includes('Ready in')
process.kill(-dev.pid, 'SIGTERM')

const lines = stripVTControlCharacters(output).split('\n')
if (!ready) {
  console.error(lines.join('\n'))
  console.error('nuxt dev never became ready')
  process.exit(2)
}
const found = lines.filter(line => WARNINGS.some(warning => line.includes(warning)))
for (const line of found) console.error(line.trim())
console.log(found.length ? `FAIL: ${found.length} warning(s)` : 'PASS: no warning')
process.exit(found.length ? 1 : 0)
