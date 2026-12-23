import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Vercel sets VERCEL during its builds; see src/monitoring.tsx.
  define: { __ON_VERCEL__: JSON.stringify(Boolean(process.env.VERCEL)) },
})
