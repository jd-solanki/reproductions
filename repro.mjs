// The app stops allowing invitations, then the same invitation is sent again with `resend: true`.
// Exits 1 when the resend gets past `beforeCreateInvitation`.
import { APIError } from 'better-auth/api'
import { setup } from './setup.mjs'

let allowed = true
let emails = 0
const { database, post } = await setup({
  organizationHooks: {
    beforeCreateInvitation: async () => {
      if (!allowed) throw new APIError('FORBIDDEN', { message: 'Refused by the app' })
    },
  },
  sendInvitationEmail: async () => {
    emails++
  },
})
const expiresAt = () => database.prepare('select "expiresAt" from invitation').get().expiresAt

const { body: organization } = await post('/organization/create', { name: 'Acme', slug: 'acme' })
const invitation = { email: 'sam@example.com', role: 'member', organizationId: organization.id }
const first = await post('/organization/invite-member', invitation)
console.log(`invite, allowed -> ${first.status}, emails sent: ${emails}`)
if (first.status !== 200) throw new Error('the first invitation must answer 200')

allowed = false
const other = await post('/organization/invite-member', { ...invitation, email: 'kim@example.com' })
console.log(`invite, refused by the hook -> ${other.status}, emails sent: ${emails}`)

const before = expiresAt()
await new Promise((resolve) => setTimeout(resolve, 50))
const resent = await post('/organization/invite-member', { ...invitation, resend: true })
console.log(`resend, refused by the hook -> ${resent.status}, emails sent: ${emails}`)
console.log(`expiresAt extended: ${expiresAt() !== before}`)

if (resent.status === 200) {
  console.error('BUG: the resend never ran beforeCreateInvitation.')
  process.exitCode = 1
}
