import { organization } from 'better-auth/plugins'
import { defineAuth } from 'vite-hub/auth'
import { authDatabase } from 'vite-hub/auth/database'

export default defineAuth({
  appName: 'Repro',
  database: authDatabase(),
  emailAndPassword: { enabled: true },
  plugins: [organization({ teams: { enabled: process.env.TEAMS !== 'off' } })],
})
