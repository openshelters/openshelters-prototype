import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'
import { xliffPlugin } from './scripts/i18n/vitePlugin.ts'

export default defineConfig({
  plugins: [
    react(),
    xliffPlugin(),
    // Makes the app installable, and saves the built files on the device with a
    // service worker (a script that the browser runs in the background), so that
    // the app opens without a network.
    VitePWA({
      // A new version is downloaded in the background and shown the next time
      // the app is opened or reloaded. An open page is never reloaded, because
      // the user would lose the text in a form.
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      manifest: {
        id: '/',
        name: 'OpenShelters',
        short_name: 'OpenShelters',
        display: 'standalone',
        // No colour here: Android would paint the bar at the bottom with it in
        // the light and the dark mode. Without it, that bar follows the device.
        // `undefined`, because the plugin replaces a missing value with green.
        // The bar at the top gets its colour from <meta name="theme-color">.
        theme_color: undefined,
        // The start screen, until the page opens. It cannot follow the mode.
        background_color: '#ffffff',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      // The fonts are needed without a network too.
      workbox: { globPatterns: ['**/*.{js,css,html,svg,ico,woff2}'] },
    }),
  ],
  // Makes the "@/..." imports from tsconfig work in Vite and Vitest.
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'jsdom',
    include: ['{src,scripts}/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
  },
})
