import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  define: {
    // Garante que import.meta.env.VITE_API_URL funciona no build
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
