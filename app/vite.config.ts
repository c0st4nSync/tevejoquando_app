import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// No GitHub Pages o site fica em /<nome-do-repositorio>/; no computador continua em /.
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1]
export default defineConfig({
  base: process.env.GITHUB_ACTIONS && repo ? `/${repo}/` : '/',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  server: {
    proxy: { '/ical': { target: 'http://127.0.0.1:8321', headers: { 'X-Calendario': '1' } } },
  },
})
