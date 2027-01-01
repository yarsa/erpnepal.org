import { readFile } from 'node:fs/promises'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { loadStats, photoDir } from './scripts/stats'

// `vite dev` skips the pre-render step, which is where project numbers are
// injected. Without this the project facts would be empty in dev.
function devStats(): Plugin {
  return {
    name: 'dev-stats',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/assets/people', async (req, res, next) => {
        const name = req.url?.match(/^\/(\d+\.(?:jpg|png|webp))$/)?.[1]
        if (!name) return next()
        try {
          res.end(await readFile(new URL(name, photoDir)))
        } catch {
          next()
        }
      })
    },
    async transformIndexHtml() {
      const stats = await loadStats()
      return [{ tag: 'script', children: `window.__STATS__=${JSON.stringify(stats)}`, injectTo: 'head' }]
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devStats()],
  // The manifest lets the prerender step preload each page's chunks.
  build: { manifest: true },
})
