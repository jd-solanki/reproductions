import { organization } from 'better-auth/plugins'
import { defaultAc, defaultRoles } from 'better-auth/plugins/organization/access'
import { defineAuth } from 'vite-hub/auth'
import { authDatabase } from 'vite-hub/auth/database'

export default defineAuth({
  appName: 'Repro',
  database: authDatabase(),
  emailAndPassword: { enabled: true },
  plugins: [
    organization({ ac: defaultAc, roles: defaultRoles, dynamicAccessControl: { enabled: true } }),
  ],
})
