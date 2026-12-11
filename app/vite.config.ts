import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Em desenvolvimento, /ical vai para o servidor local (server.js), que busca links .ics.
// No GitHub Pages o site fica em /tevejoquando/; no computador continua em /.
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/tevejoquando/' : '/',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  server: {
    proxy: { '/ical': { target: 'http://127.0.0.1:8321', headers: { 'X-Calendario': '1' } } },
  },
})
