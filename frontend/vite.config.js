import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendUrl = env.VITE_BACKEND_URL || ''
  return {
    plugins: [react()],
    build: {
      outDir: 'dist',
      chunkSizeWarningLimit: 1500,
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: backendUrl || 'http://localhost:5000',
          changeOrigin: true,
        },
      },
    }
  }
})
