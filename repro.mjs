// Starts the dev server and creates one role twice: one after the other, then both at the same
// time. Exits 1 when an organization ends up with two roles of one name.
import { spawn } from 'node:child_process'

const base = 'http://localhost:3917'
const server = spawn('pnpm', ['dev'], { stdio: ['ignore', 'ignore', 'inherit'], detached: true })

async function waitForServer() {
  for (let i = 0; i < 120; i++) {
    try {
      return await fetch(`${base}/api/auth/ok`)
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500))
    }
  }
  throw new Error('dev server did not start')
}

let cookie = ''
async function call(path, body) {
  const response = await fetch(`${base}/api/auth${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'content-type': 'application/json', origin: base, cookie },
    body: body && JSON.stringify(body),
  })
  if (path === '/sign-up/email')
    cookie = response.headers.getSetCookie().map((value) => value.split(';')[0]).join('; ')
  const text = await response.text()
  return { status: response.status, body: text ? JSON.parse(text) : undefined }
}

async function createTwice(atOnce) {
  const slug = crypto.randomUUID()
  const { body: organization } = await call('/organization/create', { name: 'Acme', slug })
  // The two roles share a name and allow different things.
  const create = (action) =>
    call('/organization/create-role', {
      organizationId: organization.id,
      role: 'recruiter',
      permission: { invitation: [action] },
    })
  const answers = atOnce
    ? await Promise.all([create('create'), create('cancel')])
    : [await create('create'), await create('cancel')]
  const { body: roles } = await call(`/organization/list-roles?organizationId=${organization.id}`)
  return { statuses: answers.map(({ status }) => status).sort().join(' and '), roles }
}

try {
  await waitForServer()
  const signUp = await call('/sign-up/email', {
    name: 'Ada',
    email: `ada-${Date.now()}@example.com`,
    password: 'correct-horse-battery-staple',
  })
  if (signUp.status !== 200) throw new Error(`sign-up answered ${signUp.status}`)

  const inOrder = await createTwice(false)
  console.log(`one after the other: ${inOrder.statuses}, roles named "recruiter": ${inOrder.roles.length}`)
  if (inOrder.statuses !== '200 and 400') throw new Error('the check means nothing unless this works')

  const tries = 20
  let duplicated
  let count = 0
  for (let i = 0; i < tries; i++) {
    const { roles } = await createTwice(true)
    if (roles.length > 1) {
      count++
      duplicated = roles
    }
  }
  console.log(`at the same time: two roles named "recruiter" in ${count} of ${tries} tries`)
  if (duplicated) {
    console.log(duplicated.map(({ role, permission }) => `  ${role} ${JSON.stringify(permission)}`).join('\n'))
    console.error('BUG: one organization has two roles with one name.')
    process.exitCode = 1
  }
} finally {
  process.kill(-server.pid, 'SIGTERM')
}
