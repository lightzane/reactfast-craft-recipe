import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  base: '/reactfast-craft-recipe/',
  server: {
    port: 5678,
    host: '0.0.0.0',
  },
  plugins: [
    react(), //
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
