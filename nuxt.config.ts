export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  modules: ['vite-hub/nuxt'],
  vitehub: {
    host: 'cloudflare',
    // No KV: on Cloudflare the default driver counts in the ViteHubRateLimit Durable Object.
    rateLimit: true,
  },
})
