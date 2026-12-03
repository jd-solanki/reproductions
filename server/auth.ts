import { admin } from 'better-auth/plugins'
import { defineAuth } from 'vite-hub/auth'
import { authDatabase } from 'vite-hub/auth/database'

export default defineAuth({
  database: authDatabase(),
  emailAndPassword: { enabled: true },
  // `admin()` or `additionalFields`, each on its own, makes Auth generate its own `user` table object in .vitehub/auth/schema.ts.
  user: { additionalFields: { language: { type: 'string', required: false } } },
  plugins: [admin()],
})
