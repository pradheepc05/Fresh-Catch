import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  cacheDir: path.resolve(__dirname, '../../node_modules/.vite-client'),
  publicDir: path.resolve(__dirname, '../../assets'),
  plugins: [react(), tailwindcss()],
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: {
      '@admin': path.resolve(__dirname, '../admin/src'),
      '@supervisor': path.resolve(__dirname, '../supervisor/src'),
      '@client': path.resolve(__dirname, './src'),
      '@fresh-catch/shared': path.resolve(__dirname, '../../packages/shared/src'),
      '@fresh-catch/api-client': path.resolve(__dirname, '../../packages/api-client/src'),
    },
  },
  build: {
    outDir: '../../dist/client',
    emptyOutDir: true,
  },
  server: {
    port: 5000,
    strictPort: true,
    host: '0.0.0.0',
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
});
