import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// base './' → rutas relativas: funciona en GitHub Pages (/repo/), en subcarpetas y en cualquier hosting estático.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
  },
})
