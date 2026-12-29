import { defineHandler } from 'nuxt/server'
import { blob } from 'vite-hub/blob'

export default defineHandler(async () => {
  await blob.store('private').put('a.txt', 'hello')
  return 'ok'
})
