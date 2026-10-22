import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Tanggal build untuk footer Menu Demo; bisa ditimpa lewat env VITE_BUILD_DATE.
process.env.VITE_BUILD_DATE ??= new Date().toISOString()

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
