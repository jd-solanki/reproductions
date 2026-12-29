import { defineDatabase } from 'vite-hub/database'

export default defineDatabase({
  dialect: 'postgresql',
  driver: 'postgres-js',
  connection: { url: 'postgres://app:app@127.0.0.1:54371/app' },
  schema: {},
})
