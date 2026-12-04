import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

// Stands in for a package such as @vite-hub/auth that contributes tables.
export const contributed = {
  pluginItems: sqliteTable('plugin_items', { id: integer('id').primaryKey(), name: text('name') }),
}
