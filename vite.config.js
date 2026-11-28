import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Hosts allowed to reach the dev server (the cloud preview origin(s) for this
// workspace). Kept explicit rather than `allowedHosts: true` so the server is
// not opened to arbitrary Host headers.
const allowedHosts = (process.env.ALLOWED_HOSTS ?? '')
  .split(',')
  .map((h) => h.trim())
  .filter(Boolean)

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    strictPort: true,
    allowedHosts,
  },
  build: {
    outDir: 'dist',
  },
})
