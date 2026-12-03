import { defineHandler } from 'nuxt/server'
import { requireAuth, useAuth } from 'vite-hub/auth/server'

export default defineHandler(async (event) => {
  const { user } = await requireAuth(event)
  const auth = useAuth(event)
  return { id: user.id, hasApi: Boolean(auth.api) }
})
