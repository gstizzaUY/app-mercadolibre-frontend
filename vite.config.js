import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Los console.log/debug olvidados no llegan a producción (los error y warn sí)
  esbuild: { pure: ['console.log', 'console.debug', 'console.info'] },
  cacheDir: 'C:/Dev/vite-cache/yobot',
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./test/setup.js'],
    css: false,
  },
})
