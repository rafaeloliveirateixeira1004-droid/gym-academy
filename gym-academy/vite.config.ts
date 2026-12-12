import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' permite abrir o build em qualquer pasta/servidor estático
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 2500,
    assetsInlineLimit: 0,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
} as any);
