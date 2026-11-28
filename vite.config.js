import { defineConfig } from 'vite'

export default defineConfig({
  root: '.',
  server: {
    port: 3002,
    host: true,
    strictPort: true
  },
  build: {
    outDir: 'dist'
  }
})
