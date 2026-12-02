/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import { eurekaLectura } from './dev/eurekaLectura.ts'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  const entorno = loadEnv(mode, process.cwd(), '')

  return {
    devtools: {
      apply: 'serve',
    },
    plugins: [react(), tailwindcss(), ...(mode === 'lectura' ? [eurekaLectura(entorno)] : [])],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: env.VITE_GATEWAY_URL || 'http://localhost:8080',
          changeOrigin: true,
        },
      },
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/test/setup.ts',
      css: true,
    },
  }
})
