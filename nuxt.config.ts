export default defineNuxtConfig({
  compatibilityDate: '2026-10-01',
  modules: ['vite-hub/nuxt'],
  nitro: { preset: 'cloudflare_module' },
  vitehub: { rateLimit: true },
})
