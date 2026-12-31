import evlog from 'evlog/nitro/v3'
import { defineConfig } from 'nitro'

const errorHandler = process.env.EVLOG_ERROR_HANDLER !== 'false'

export default defineConfig({
  serverDir: './',
  preset: 'standard',
  output: { dir: errorHandler ? '.output' : '.output-control' },
  modules: [evlog({ errorHandler })],
})
