import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // Send each API path to the service that owns it. In production nginx does this.
    proxy: {
      '/api/auth': 'http://localhost:3001',
      '/api/news': 'http://localhost:3002',
      '/api/clicks': 'http://localhost:3003',
    },
  },
})
