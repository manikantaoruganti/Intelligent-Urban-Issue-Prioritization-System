import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Canonical Vite configuration is located at frontend/vite.config.ts
export default defineConfig({
  root: './frontend',
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
