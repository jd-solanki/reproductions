export default defineNuxtConfig({
  modules: ['@nuxthub/core'],
  hub: {
    blob: true,
    db: 'postgresql',
  },
  $production: {
    hub: {
      blob: {
        driver: 'cloudflare-r2',
        binding: 'BLOB',
        bucketName: 'my-bucket',
      },
      db: {
        dialect: 'postgresql',
        connection: {
          hyperdriveId: '00000000000000000000000000000000',
        },
      },
    },
  },
})
