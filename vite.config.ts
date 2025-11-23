import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // Isso permite usar process.env.API_KEY mesmo no navegador (Vercel injeta no build)
    'process.env': process.env
  }
})