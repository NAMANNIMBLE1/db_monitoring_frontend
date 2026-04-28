import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '10.10.8.22',  // Server IP for MobaXterm deployment
    port: 3005,
    proxy: {
      '/api': {
        target: 'http://10.10.8.22:6000',
        changeOrigin: true,
        secure: false,
      },
      '/health': {
        target: 'http://10.10.8.22:6000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
