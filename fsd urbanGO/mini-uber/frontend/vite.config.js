import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/rides': {
        target: 'http://127.0.0.1:9000',
        changeOrigin: true,
      },
      '/drivers': {
        target: 'http://127.0.0.1:9000',
        changeOrigin: true,
      },
      '/book-ride': {
        target: 'http://127.0.0.1:7001',
        changeOrigin: true,
      },
      '/commute': {
        target: 'http://127.0.0.1:7001',
        changeOrigin: true,
      }
    }
  }
})
