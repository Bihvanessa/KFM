import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // In development the website forwards /api to the KFM server, so both share one address
  // (the sign-in cookie then works without any cross-site settings).
  server: {
    proxy: {
      '/api': { target: 'http://127.0.0.1:4000', changeOrigin: false },
    },
  },
  build: {
    rollupOptions: {
      output: {
        // React and the router change rarely: keep them in their own file so returning
        // visitors still have it saved after a website update.
        manualChunks: (id) =>
          /node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|@tanstack)[\\/]/.test(id) ? 'vendor' : undefined,
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
