import { defineConfig } from "nitro";

export default defineConfig({
  preset: "cloudflare_module",
  serverDir: "./server",
  compatibilityDate: "2026-12-01",
  experimental: { tasks: true },
  scheduledTasks: {
    "0 0 * * *": ["a", "b"],
  },
});
