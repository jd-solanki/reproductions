import { pgTable, serial, vector } from 'drizzle-orm/pg-core'
export const documents = { passages: pgTable('passages', { id: serial().primaryKey(), embedding: vector({ dimensions: 3 }).notNull() }) }
