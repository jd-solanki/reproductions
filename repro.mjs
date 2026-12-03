// Starts the built server once per secret variable and calls blob.sign() through /api/sign.
import { spawn } from 'node:child_process'

const secret = 'a'.repeat(44)
let failed = false

for (const [name, port] of [['NUXT_APP_SECRET', 3101], ['VITEHUB_SECRET', 3102]]) {
  const env = { ...process.env, PORT: String(port), [name]: secret }
  delete env[name === 'VITEHUB_SECRET' ? 'NUXT_APP_SECRET' : 'VITEHUB_SECRET']
  const server = spawn('node', ['.output/server/index.mjs'], { env, stdio: 'ignore' })
  let body
  for (let i = 0; i < 50 && !body; i++) {
    await new Promise(resolve => setTimeout(resolve, 200))
    body = await fetch(`http://localhost:${port}/api/sign`).then(r => r.json()).catch(() => undefined)
  }
  server.kill()
  console.log(`only ${name} set:`, JSON.stringify(body))
  if (!body?.url) failed = true
}

process.exit(failed ? 1 : 0)
