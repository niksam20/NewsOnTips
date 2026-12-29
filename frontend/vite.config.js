import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // In development, send API calls to the backend. In production nginx does this.
    proxy: { '/api': 'http://localhost:3001' },
  },
})
