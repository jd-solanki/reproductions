export default defineNuxtConfig({
  compatibilityDate: '2026-10-01',
  modules: ['vite-hub/nuxt'],
  vitehub: {
    blob: {
      stores: {
        default: { driver: 'fs', base: '.data/default' },
        private: { driver: 'fs', base: '.data/private' },
      },
    },
  },
})
