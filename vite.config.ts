import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    open: true,
    // Proxy /api/build/* → build server at 3002
    // This makes all build server calls same-origin from the browser's perspective,
    // eliminating CORS issues and large-body cross-origin fetch failures.
    proxy: {
      '/__build': {
        target: 'http://127.0.0.1:3002',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/__build/, ''),
        // Required for SSE streaming: disable response buffering
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => {
            proxyReq.setHeader('connection', 'keep-alive');
          });
          proxy.on('proxyRes', (proxyRes) => {
            // Ensure SSE streams through immediately without buffering
            proxyRes.headers['cache-control'] = 'no-cache';
            proxyRes.headers['x-accel-buffering'] = 'no';
          });
        },
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
