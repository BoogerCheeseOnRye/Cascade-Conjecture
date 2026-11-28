/**
 * Builds the playable game into docs/ so GitHub Pages can serve it straight from
 * the `main` branch `/docs` folder (Settings → Pages → Deploy from a branch).
 *
 * `base: './'` keeps every asset path relative, so the same files work at
 * /Cascade-Conjecture/ on github.io and at a custom domain without changes.
 * The docs markdown and screenshots live in the same folder, so the output
 * directory is not emptied — only the previous build's assets are cleared.
 */
import { rmSync } from 'node:fs'
import { build } from 'vite'
import react from '@vitejs/plugin-react'

rmSync('docs/assets', { recursive: true, force: true })

await build({
  configFile: false,
  base: './',
  plugins: [react()],
  build: {
    outDir: 'docs',
    emptyOutDir: false,
    assetsDir: 'assets',
  },
})

console.log('Pages build written to docs/ (index.html + assets/)')
