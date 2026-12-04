import { defineHandler } from 'nitro/h3'
import { requireAuth } from 'vite-hub/auth/server'

// The handler already resolved the session, so the request's wide event should name this user.
export default defineHandler(async (event) => {
  const { user } = await requireAuth(event)
  return { id: user.id }
})
