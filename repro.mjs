// Sends the same invitation twice: one after the other, then both at the same time.
// Exits 1 when an Organization ends up with two pending invitations for one address.
import { setup } from './setup.mjs'

const { database, post } = await setup({ sendInvitationEmail: async () => {} })

async function inviteTwice(atOnce) {
  const slug = crypto.randomUUID()
  const { body: organization } = await post('/organization/create', { name: 'Acme', slug })
  const invite = () =>
    post('/organization/invite-member', {
      email: 'sam@example.com',
      role: 'member',
      organizationId: organization.id,
    })
  const answers = atOnce ? await Promise.all([invite(), invite()]) : [await invite(), await invite()]
  const { rowCount } = await database.query(
    `select id from invitation where "organizationId" = $1 and status = 'pending'`,
    [organization.id],
  )
  return { statuses: answers.map(({ status }) => status).sort().join(' and '), pending: rowCount }
}

const inOrder = await inviteTwice(false)
console.log(`one after the other: ${inOrder.statuses}, pending invitations: ${inOrder.pending}`)

const tries = 20
let duplicated = 0
for (let i = 0; i < tries; i++) if ((await inviteTwice(true)).pending > 1) duplicated++
console.log(`at the same time: two pending invitations in ${duplicated} of ${tries} tries`)
await database.end()

if (duplicated) {
  console.error('BUG: one address has two pending invitations to one Organization.')
  process.exitCode = 1
}
