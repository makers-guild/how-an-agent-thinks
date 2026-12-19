/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Served from https://<org>.github.io/how-an-agent-thinks/ on GitHub Pages.
  base: '/how-an-agent-thinks/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    // tokens.test.ts reads tokens.css as text (?raw) to check colour contrast.
    css: { include: [/tokens\.css/] },
  },
})
