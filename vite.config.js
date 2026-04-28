import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '10.10.8.22',  // Server IP for MobaXterm deployment
    port: 3001,
    proxy: {
      '/api': 'http://10.10.8.22:9000',  // Server backend
    },
  },
})
