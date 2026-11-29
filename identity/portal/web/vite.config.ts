import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

export default defineConfig(({ mode }) => {
  // Load only VITE_-prefixed public environment variables (Vite 8 security standard)
  const env = loadEnv(mode, import.meta.dirname, 'VITE_');
  const apiProxyTarget = env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:8787';

  return {
    plugins: [tailwindcss(), react()],
    envPrefix: 'VITE_',
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    server: {
      port: 5173,
      strictPort: true,
      // Preserves Vite 8 default loopback-only CORS (never set server.cors: true)
      proxy: {
        '/api': {
          target: apiProxyTarget,
          changeOrigin: true,
        },
        '/webhooks': {
          target: apiProxyTarget,
          changeOrigin: true,
        },
      },
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
      },
    },
    preview: {
      port: 4173,
      strictPort: true,
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      // Never publish client source maps in public Static Assets
      sourcemap: false,
    },
  };
});
