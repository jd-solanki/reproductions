export default defineNuxtConfig({
  // A layer published as a package. It holds no auth settings.
  extends: ['@acme/ui-layer'],
  modules: ['@nuxtjs/better-auth'],
  // An environment override with no auth settings.
  $production: {
    routeRules: {
      '/**': { headers: { 'x-frame-options': 'DENY' } },
    },
  },
})
