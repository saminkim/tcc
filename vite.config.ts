import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // GitHub project page: https://saminkim.github.io/tcc/
  base: '/tcc/',
  plugins: [react(), tailwindcss()],
})
