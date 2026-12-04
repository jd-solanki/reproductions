import { fileURLToPath } from 'node:url'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['vite-hub/nuxt'],
  vite: {
    plugins: [{
      name: 'repro/contribute-tables',
      // @ts-expect-error ViteHub's contribution field
      vitehub: {
        databases: () => [{
          name: 'plugin-items',
          definition: { module: fileURLToPath(new URL('./contrib/schema.ts', import.meta.url)), export: 'contributed' },
          tables: { pluginItems: 'plugin_items' },
        }],
      },
    }],
  },
})
