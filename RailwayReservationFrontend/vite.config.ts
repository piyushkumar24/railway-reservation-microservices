import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Spoof origin to match backend's CorsConfigurationSource allowedOrigins
const BACKEND_ORIGIN = 'http://localhost:3000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8081',
        changeOrigin: true,
        headers: { origin: BACKEND_ORIGIN },
      },
      '/train-api': {
        target: 'http://localhost:8090',
        changeOrigin: true,
        rewrite: (path: string) => path.replace(/^\/train-api/, ''),
        headers: { origin: BACKEND_ORIGIN },
      },
      '/reservation-api': {
        target: 'http://localhost:8091',
        changeOrigin: true,
        rewrite: (path: string) => path.replace(/^\/reservation-api/, ''),
        headers: { origin: BACKEND_ORIGIN },
      },
      '/payment-gw': {
        target: 'http://localhost:8083',
        changeOrigin: true,
        rewrite: (path: string) => path.replace(/^\/payment-gw/, ''),
        headers: { origin: BACKEND_ORIGIN },
      },
    },
  },
})

