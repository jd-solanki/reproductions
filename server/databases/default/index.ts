import { defineDatabase } from 'vite-hub/database'

export default defineDatabase({
  dialect: 'postgresql',
  connection: { url: 'postgres://postgres:postgres@127.0.0.1:55439/postgres' },
  schema: {},
})
