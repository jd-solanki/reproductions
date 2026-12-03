import { defineAuth } from 'vite-hub/auth'

export default defineAuth({
  // `appName` is a Nitro auto-import from `server/utils/appName.ts`.
  appName: appName(),
  emailAndPassword: { enabled: true },
})
