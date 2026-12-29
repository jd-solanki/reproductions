import { sql } from 'drizzle-orm'
import { db } from 'vite-hub/database'

export default defineEventHandler(async () => {
  await db.execute(sql`select 1`)
  return { ok: true, userAgent: navigator.userAgent }
})
