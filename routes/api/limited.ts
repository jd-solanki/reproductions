import { defineHandler, HTTPError } from 'nitro'

export default defineHandler(() => {
  throw new HTTPError({
    status: 429,
    message: 'Too many requests',
    headers: { 'Retry-After': '60' },
  })
})
