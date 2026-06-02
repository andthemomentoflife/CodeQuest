import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/analyze': 'http://localhost:8000',
      '/world': 'http://localhost:8000',
      '/npc': 'http://localhost:8000',
      '/quest': 'http://localhost:8000',
      '/file': 'http://localhost:8000',
    },
  },
})
