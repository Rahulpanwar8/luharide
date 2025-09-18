import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
          ui: ['framer-motion'],
          utils: ['axios']
        }
      }
    }
  },
  server: {
    proxy: {
      "/api": {
        target: "https://luharide.in",
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
