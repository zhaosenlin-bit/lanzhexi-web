import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    sourcemap: false,
    cssMinify: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('three') || id.includes('@react-three') || id.includes('@dimforge') || id.includes('meshline')) {
              return 'three'
            }
            if (id.includes('ogl') || id.includes('motion')) {
              return 'motion'
            }
            if (id.includes('react') && id.includes('scheduler')) {
              return 'react'
            }
          }
        },
      },
    },
  },
})
