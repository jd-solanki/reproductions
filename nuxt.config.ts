export default defineNuxtConfig({
  modules: ['@nuxt/content', 'nuxt-ai-ready'],
  site: { url: 'https://example.com' },
  content: { experimental: { sqliteConnector: 'native' } },
})
