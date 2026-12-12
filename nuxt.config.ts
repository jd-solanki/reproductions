export default defineNuxtConfig({
  compatibilityDate: '2026-10-01',
  modules: ['@nuxtjs/seo'],
  site: { url: 'https://example.com', name: 'Repro' },

  // Every optional module off, so only `@nuxtjs/seo` itself is left.
  ogImage: { enabled: false },
  sitemap: { enabled: false },
  robots: { enabled: false },
  schemaOrg: { enabled: false },
  linkChecker: { enabled: false },
  seo: { enabled: false },
  aiReady: false,
  skewProtection: false,
})
