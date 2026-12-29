import { vitehub } from 'vite-hub'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vitehub({ blob: true })],
})
