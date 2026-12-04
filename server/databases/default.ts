import { defineDatabase } from 'vite-hub/database'
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export default defineDatabase({
  dialect: 'sqlite',
  schema: {
    notes: sqliteTable('notes', { id: integer('id').primaryKey(), title: text('title') }),
  },
})
