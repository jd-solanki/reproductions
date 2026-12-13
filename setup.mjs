import { Pool } from 'pg'
import { betterAuth } from 'better-auth'
import { getMigrations } from 'better-auth/db/migration'
import { organization } from 'better-auth/plugins'

const origin = 'http://localhost:3000'

/** A Better Auth instance on Postgres, and a POST that calls it as a browser does. */
export async function setup(organizationOptions) {
  const database = new Pool({
    connectionString: 'postgres://postgres:postgres@127.0.0.1:55439/postgres',
  })
  const auth = betterAuth({
    baseURL: origin,
    secret: 'a-secret-for-this-reproduction-only',
    database,
    emailAndPassword: { enabled: true },
    plugins: [organization(organizationOptions)],
  })
  await (await getMigrations(auth.options)).runMigrations()

  let cookie = ''
  async function post(path, body) {
    const response = await auth.handler(
      new Request(`${origin}/api/auth${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin, cookie },
        body: JSON.stringify(body),
      }),
    )
    const text = await response.text()
    if (path === '/sign-up/email')
      cookie = response.headers.getSetCookie().map((value) => value.split(';')[0]).join('; ')
    return { status: response.status, body: text ? JSON.parse(text) : undefined }
  }
  await post('/sign-up/email', {
    name: 'Omar',
    email: `omar-${Date.now()}@example.com`,
    password: 'correct-horse-battery-staple',
  })
  return { database, post }
}
