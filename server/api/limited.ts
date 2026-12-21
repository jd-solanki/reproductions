import { defineHandler } from 'nuxt/server'
import { requireRateLimit } from 'vite-hub/rate-limit'

export default defineHandler(async (event) => {
  await requireRateLimit(event, 'limited', { key: 'anyone', limit: 1000, window: '1m' })
  return 'ok'
})
