import { defineRelationsPart } from 'drizzle-orm'
import { pgTable, serial, text } from 'drizzle-orm/pg-core'
import { authPostgresSchema } from 'vite-hub/auth/schema'
import { defineDatabase } from 'vite-hub/database'

export const order = pgTable('order', {
  id: serial('id').primaryKey(),
  // The foreign key works.
  userId: text('user_id').notNull().references(() => authPostgresSchema.user.id, { onDelete: 'cascade' }),
})

export default defineDatabase({
  dialect: 'postgresql',
  schema: { order },
  // The relation fails: `authPostgresSchema.user` is not the `user` table object that Auth adds to the Database.
  relations: defineRelationsPart({ user: authPostgresSchema.user, order }, r => ({
    order: { user: r.one.user({ from: r.order.userId, to: r.user.id }) },
  })),
})
