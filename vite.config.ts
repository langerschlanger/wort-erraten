import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
export default defineConfig({
  base: './',
  plugins: [tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { host: '0.0.0.0' },
  build: {
    rollupOptions: { output: { manualChunks: module => /node_modules\/[a-z-]*firebase\//.test(module) || module.includes('node_modules/@firebase/') ? 'firebase' : undefined } }
  }
})
