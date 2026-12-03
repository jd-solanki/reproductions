import { defineHandler } from 'nitro/h3'
import { blob } from '@nuxthub/blob'

export default defineHandler(async () => {
  await blob.delete('a.txt')
  await blob.del('b.txt')
  return { ok: true }
})
