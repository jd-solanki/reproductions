export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['vite-hub/nuxt'],
  vitehub: { blob: { driver: 'fs' } },
})
