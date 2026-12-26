import { defineConfig } from 'vite'
import { resolve } from 'node:path'
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 2500,
    rollupOptions: { input: { main: resolve(import.meta.dirname, 'index.html'), prueba: resolve(import.meta.dirname, 'prueba.html') } },
  },
})
