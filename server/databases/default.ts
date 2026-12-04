import { defineDatabase } from 'vite-hub/database'

export default defineDatabase({
  dialect: 'postgresql',
  // No `driver`: the postgres.js default. The control sets `driver: 'node-postgres'`.
  connection: { url: process.env.DATABASE_URL },
  cloudflare: { binding: 'POSTGRES', hyperdriveId: process.env.CLOUDFLARE_HYPERDRIVE_ID },
  schema: {},
})
