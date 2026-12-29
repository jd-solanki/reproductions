export default defineNuxtConfig({
  compatibilityDate: '2026-10-01',
  // nitro-cloudflare-dev gives `nuxt dev` the Cloudflare bindings, as `globalThis.__env__`.
  modules: ['nitro-cloudflare-dev', 'vite-hub/nuxt'],
  // The control sets REPRO_PRESET=node_server.
  nitro: { preset: process.env.REPRO_PRESET || 'cloudflare_module' },
  vitehub: { database: true },
})
