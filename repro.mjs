import { createPolarCore } from '@polar-sh/sdk/2026-10'
import { listCustomers, updateCustomers } from '@polar-sh/sdk/2026-10/services/customers'
import { checkout, polar } from '@polar-sh/better-auth'
import { betterAuth } from 'better-auth'
import { memoryAdapter } from 'better-auth/adapters/memory'
import { organization } from 'better-auth/plugins'

// A stub of Polar. The README links the server code each answer follows.
let customers = []
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
const list = (items) => json({ items, pagination: { total_count: items.length, max_page: 1 } })
globalThis.fetch = async (input, init) => {
  const request = new Request(input, init)
  const url = new URL(request.url)
  const [, , , ...path] = url.pathname.replace(/\/$/, '').split('/')
  const body = request.method === 'GET' ? undefined : await request.json()

  if (!path.length && request.method === 'GET') {
    return list(customers.filter(({ email }) => email === url.searchParams.get('email')))
  }
  if (!path.length) {
    const { owner, ...customer } = body
    customers.push({ id: crypto.randomUUID(), ...customer, members: [{ ...owner, role: 'owner' }] })
    return json(customers.at(-1), 201)
  }
  const external = path[0] === 'external'
  const [id, members, memberId] = external ? path.slice(1) : path
  const customer = customers.find((it) => (external ? it.external_id : it.id) === id)
  if (customer && !members) {
    // Setting `external_id` or `type` leaves the owner member as it is.
    if (request.method === 'PATCH') Object.assign(customer, body)
    return json(customer)
  }
  if (customer && !memberId) {
    if (request.method === 'GET') {
      const role = url.searchParams.get('role')
      return list(customer.members.filter((it) => !role || it.role === role))
    }
    const existing = customer.members.find(({ email }) => email === body.email)
    if (!existing) customer.members.push(body)
    return json(existing ?? body, 201)
  }
  const member = customer?.members.find((it) => it.external_id === memberId)
  if (!member) return json({ error: 'ResourceNotFound', detail: 'Not found' }, 404)
  if (request.method === 'PATCH') Object.assign(member, body)
  return json(member)
}

async function changeRole({ boughtAsGuest }) {
  const client = createPolarCore({ accessToken: 'stub', environment: 'sandbox' })
  // What a guest checkout leaves: an individual Customer whose owner member has no external id.
  customers = boughtAsGuest
    ? [
        {
          id: crypto.randomUUID(),
          type: 'individual',
          email: 'ann@example.com',
          external_id: null,
          members: [{ email: 'ann@example.com', external_id: null, role: 'owner' }],
        },
      ]
    : []

  const db = { user: [], session: [], account: [], verification: [], organization: [], member: [], invitation: [] }
  const auth = betterAuth({
    baseURL: 'http://localhost:3000',
    secret: 'a-secret-only-for-this-reproduction',
    database: memoryAdapter(db),
    emailAndPassword: { enabled: true },
    plugins: [
      organization({
        organizationHooks: {
          // Runs before the Polar plugin's own hook, which then finds this Customer and keeps it.
          async afterCreateOrganization({ organization, user }) {
            const guest = (await listCustomers(client)({ email: user.email })).items[0]
            if (!guest) return
            await updateCustomers(client)(guest.id, { type: 'team', external_id: organization.id })
          },
        },
      }),
      polar({ client, experimental_organizationSync: { enabled: true }, use: [checkout()] }),
    ],
  })
  const signUp = (name) =>
    auth.api.signUpEmail({
      body: { name, email: `${name}@example.com`, password: 'password1234' },
      returnHeaders: true,
    })

  const ann = await signUp('ann')
  const bob = await signUp('bob')
  const { id: organizationId } = await auth.api.createOrganization({
    body: { name: 'Acme', slug: 'acme', userId: ann.response.user.id },
  })
  const { id: memberId } = await auth.api.addMember({
    body: { organizationId, userId: bob.response.user.id, role: 'member' },
  })

  const cookie = ann.headers.getSetCookie().map((value) => value.split(';')[0]).join('; ')
  let answer = 'ok'
  try {
    await auth.api.updateMemberRole({
      body: { organizationId, memberId, role: 'admin' },
      headers: new Headers({ cookie }),
    })
  } catch (error) {
    answer = `${error.name}: ${error.message}`
  }
  return { answer, savedRole: db.member.find(({ id }) => id === memberId).role }
}

console.log('control, Customer made by the plugin:', await changeRole({ boughtAsGuest: false }))
const result = await changeRole({ boughtAsGuest: true })
console.log('Customer made by a guest checkout:   ', result)
process.exit(result.answer === 'ok' ? 0 : 1)
