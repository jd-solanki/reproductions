import { defineDatabase } from 'vite-hub/database'

// No connection, so it runs on PGlite.
export default defineDatabase({ dialect: 'postgresql', schema: {} })
