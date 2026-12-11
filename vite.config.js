import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// En production, le site est servi par GitHub Pages sous /keyforge/
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/keyforge/' : '/',
  plugins: [react(), tailwindcss()],
}))
