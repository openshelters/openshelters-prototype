import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { xliffPlugin } from './scripts/i18n/vitePlugin.ts'

export default defineConfig({
  plugins: [react(), xliffPlugin()],
  // Makes the "@/..." imports from tsconfig work in Vite and Vitest.
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'jsdom',
    include: ['{src,scripts}/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
  },
})
