import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from "@tailwindcss/vite"
// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api/auth': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
      },
      '/api/airline': {
        target: 'http://localhost:3002',
        changeOrigin: true,
        secure: false,
      },
      '/api/airport': {
        target: 'http://localhost:3002',
        changeOrigin: true,
        secure: false,
      },
      '/api/flight': {
        target: 'http://localhost:3002',
        changeOrigin: true,
        secure: false,
      },
      '/api/schedule': {
        target: 'http://localhost:3002',
        changeOrigin: true,
        secure: false,
      },
      '/api/search': {
        target: 'http://localhost:3002',
        changeOrigin: true,
        secure: false,
      },
      '/api/bookings': {
        target: 'http://localhost:3004',
        changeOrigin: true,
        secure: false,
      },
      '/api/payments': {
        target: 'http://localhost:3005',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
