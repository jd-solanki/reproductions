export default defineNuxtConfig({
  extends: ['@repro/layer'],
  modules: ['@nuxthub/core'],
  hub: {
    db: 'sqlite',
  },
})
