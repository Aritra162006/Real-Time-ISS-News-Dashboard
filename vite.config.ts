import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react/') || id.includes('react-dom/')) return 'vendor';
            if (id.includes('recharts/')) return 'charting';
            if (id.includes('leaflet/') || id.includes('react-leaflet/')) return 'mapping';
            return 'vendor_others';
          }
        }
      }
    }
  }
})
