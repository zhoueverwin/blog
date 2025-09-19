import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          ui: [
            '@radix-ui/react-dialog',
            '@radix-ui/react-dropdown-menu',
            '@radix-ui/react-navigation-menu'
          ],
          forms: ['react-hook-form', 'zod'],
          utils: ['date-fns', 'clsx', 'tailwind-merge']
        }
      }
    }
  },
  server: {
    allowedHosts: true,
    port: 5173,
    host: true,
    watch: {
      usePolling: false,
      ignored: [
        '**/node_modules/**', 
        '**/dist/**', 
        '**/.git/**', 
        '**/aws-waf/**', 
        '**/analytics-backend/**', 
        '**/scripts/**',
        '**/migration*',
        '**/*.log',
        '**/*.json',
        '**/public/**',
        '**/docs/**',
        '**/test/**',
        '**/tests/**',
        '**/spec/**',
        '**/coverage/**',
        '**/tmp/**',
        '**/temp/**'
      ]
    },
    proxy: {
      '/api/analytics': {
        target: 'https://ws1r2fyc6h.execute-api.us-east-1.amazonaws.com/prod',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/analytics/, '/analytics')
      }
    }
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
    extensions: ['.mjs', '.js', '.jsx', '.ts', '.tsx', '.json']
  },
  optimizeDeps: {
    esbuildOptions: {
      loader: {
        '.js': 'jsx',
      },
    },
  },
}) 