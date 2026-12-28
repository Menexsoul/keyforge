import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// En production, le site est servi par GitHub Pages sous /keyforge/ ;
// `npm run preview` sert ce même build, donc à la même adresse.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/keyforge/' : '/',
  plugins: [react(), tailwindcss()],
}))
