import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // 'base: ./' is CRITICAL for GoDaddy/Shared hosting so links work in subfolders
  base: './', 
  publicDir: 'public', // Explicitly tells Vite where to look for logo.png
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    emptyOutDir: true // Clears the dist folder before rebuilding
  }
});