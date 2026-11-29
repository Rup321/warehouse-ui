import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// Evaluator/test harness may set VITE_API_BASE_URL, REACT_APP_API_BASE_URL,
// or a plain API_BASE_URL. Resolve them in that order at build time and
// expose the result as import.meta.env.VITE_API_BASE_URL, so app code only
// ever reads one name. See README.md "Configuration" for details.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const resolvedApiBaseUrl =
    env.VITE_API_BASE_URL || env.REACT_APP_API_BASE_URL || env.API_BASE_URL || 'http://127.0.0.1:8000'

  return {
    plugins: [react()],
    define: {
      'import.meta.env.VITE_API_BASE_URL': JSON.stringify(resolvedApiBaseUrl),
    },
    server: {
      host: process.env.HOST || '127.0.0.1',
      port: Number(process.env.PORT) || 3000,
    },
  }
})
