import { blob } from 'vite-hub/blob'

export default defineEventHandler(async () => {
  const [error, link] = await blob.sign('hello.txt', { expiresIn: '5m' })
  if (error) return { error: error.message, cause: (error.cause as Error | undefined)?.message }
  return { url: link.url }
})
