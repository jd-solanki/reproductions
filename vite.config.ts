import { defineConfig } from 'vite'
import { vitehub } from 'vite-hub'

export default defineConfig({
  // `logs: true` registers evlog and keeps each request's wide event for `vitehub logs list`.
  plugins: [vitehub({ logs: true })],
})
