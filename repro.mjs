import { createPolarCore } from '@polar-sh/sdk/2026-10'
import { checkout, polar } from '@polar-sh/better-auth'
import { betterAuth } from 'better-auth'
import { memoryAdapter } from 'better-auth/adapters/memory'
import { admin, organization } from 'better-auth/plugins'

// A stub of Polar: team Customers by external id, which is all this bug needs.
const customers = new Map()
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
globalThis.fetch = async (input, init) => {
  const request = new Request(input, init)
  const path = new URL(request.url).pathname.replace(/\/$/, '')
  if (request.method === 'POST' && path === '/v1/customers') {
    const customer = { id: crypto.randomUUID(), ...(await request.json()) }
    customers.set(customer.external_id, customer)
    return json(customer, 201)
  }
  const customer = customers.get(path.replace('/v1/customers/external/', ''))
  if (request.method === 'GET' && customer) return json(customer)
  return json({ error: 'ResourceNotFound', detail: 'Not found' }, 404)
}

async function deleteSoleOwner({ sync }) {
  customers.clear()
  const db = { user: [], session: [], account: [], verification: [], organization: [], member: [], invitation: [] }
  const auth = betterAuth({
    baseURL: 'http://localhost:3000',
    secret: 'a-secret-only-for-this-reproduction',
    database: memoryAdapter(db),
    emailAndPassword: { enabled: true },
    plugins: [
      admin(),
      organization(),
      polar({
        client: createPolarCore({ accessToken: 'stub', environment: 'sandbox' }),
        experimental_organizationSync: { enabled: sync },
        use: [checkout()],
      }),
    ],
  })
  const signUp = (name) =>
    auth.api.signUpEmail({
      body: { name, email: `${name}@example.com`, password: 'password1234' },
      returnHeaders: true,
    })

  const staff = await signUp('staff')
  db.user[0].role = 'admin'
  const ann = (await signUp('ann')).response.user
  await auth.api.createOrganization({ body: { name: 'Ann', slug: 'ann', userId: ann.id } })

  const cookie = staff.headers.getSetCookie().map((value) => value.split(';')[0]).join('; ')
  try {
    await auth.api.removeUser({ body: { userId: ann.id }, headers: new Headers({ cookie }) })
  } catch (error) {
    return `${error.name}: ${error.message}`
  }
  return db.user.some(({ id }) => id === ann.id) ? 'the user is still there' : 'deleted'
}

console.log('control, sync off:', await deleteSoleOwner({ sync: false }))
const result = await deleteSoleOwner({ sync: true })
console.log('sync on:          ', result)
process.exit(result === 'deleted' ? 0 : 1)
