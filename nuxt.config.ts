export default defineNuxtConfig({
  modules: ['@nuxtjs/mcp-toolkit'],
  compatibilityDate: '2025-07-15',
  routeRules: {
    '/': { prerender: true }
  }
})
