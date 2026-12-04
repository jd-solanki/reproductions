import { defineAuth } from 'vite-hub/auth'

export default defineAuth({
  appName: 'Repro',
  emailAndPassword: { enabled: true },
})
