import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      // All static assets in dist/ (icons, SVGs, WAVs, JSON) are hashed and precached via workbox.globPatterns below.
      // Listing them again in includeAssets emits duplicate entries with conflicting revisions (null vs MD5),
      // causing Workbox precacheAndRoute() to abort and leave Cache Storage empty.
      includeAssets: [],
      manifest: {
        name: 'Kalpika Console – Little Learners’',
        short_name: 'Kalpika',
        description: 'A magical, ad-free, offline-ready learning world for little learners aged 2–5.',
        theme_color: '#8E83C8',
        background_color: '#FFF9EF',
        display: 'standalone',
        orientation: 'any',
        start_url: '/',
        scope: '/',
        categories: ['education', 'kids'],
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,wav,mp3,ogg,webp,json,woff2}'],
        cleanupOutdatedCaches: true,
        navigateFallback: '/index.html',
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
          i18n: ['i18next', 'react-i18next'],
          audio: ['howler'],
        },
      },
    },
  },
});
