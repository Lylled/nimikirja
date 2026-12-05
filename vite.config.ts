/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages julkaisee sivun osoitteeseen /<repon nimi>/
  base: '/nimikirja/',
  plugins: [react()],
  test: {
    // Kirjaston testit ajetaan Nodessa; komponenttitestit pyytävät jsdomin
    // tiedoston alussa (@vitest-environment jsdom).
    setupFiles: ['src/test/setup.ts'],
  },
})
