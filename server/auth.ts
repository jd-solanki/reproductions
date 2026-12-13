import { createAuthMiddleware } from 'better-auth/api'
import { getLogger } from 'evlog/nitro/v3'
import { defineAuth } from 'vite-hub/auth'

export default defineAuth({
  appName: 'Repro',
  emailAndPassword: { enabled: true },
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== '/sign-up/email') return
      const log = ctx.request && getLogger({ req: ctx.request })
      console.log(`hook: request=${!!ctx.request} logger=${!!log}`)
      log?.set({ fromHook: true })
    }),
  },
})
