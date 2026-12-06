export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  modules: ['vite-hub/nuxt'],
  vitehub: {
    host: 'cloudflare',
    // Upstash shares atomic increments across isolates and needs no live store at build time.
    kv: { driver: 'upstash' },
    // Count every window in that KV instead of the Workers Rate Limiting binding.
    rateLimit: { driver: 'kv' },
  },
})
