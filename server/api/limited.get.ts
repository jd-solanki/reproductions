import { defineHandler } from 'nitro/h3'
import { requireRateLimit } from 'vite-hub/rate-limit'

export default defineHandler(async (event) => {
  await requireRateLimit(event, 'x', { key: 'k', limit: 5, window: '1m' })
  return { ok: true }
})
