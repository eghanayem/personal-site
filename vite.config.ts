import { execFileSync } from 'node:child_process'
import { cloudflare } from '@cloudflare/vite-plugin'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite-plus'

const commit = process.env.WORKERS_CI_COMMIT_SHA ?? execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()

export default defineConfig({
  // Spotify only allows 127.0.0.1 for local sign-in, not localhost
  server: { host: '127.0.0.1', port: 3000, strictPort: true },
  preview: { host: '127.0.0.1', port: 3000, strictPort: true },
  define: { __UPDATED__: JSON.stringify(new Date().toISOString()), __COMMIT__: JSON.stringify(commit.slice(0, 7)) },
  // The tests only read files, so they don't need the site running
  plugins: process.env.VITEST ? [] : [cloudflare({ viteEnvironment: { name: 'ssr' } }), tanstackStart(), react()],
})
