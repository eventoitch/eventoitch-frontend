/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'

const GATEWAY_DESPLEGADO = 'https://eventoitch-gateway-production.up.railway.app'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())

  return {
    devtools: {
      apply: 'serve',
    },
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: env.VITE_GATEWAY_URL || GATEWAY_DESPLEGADO,
          changeOrigin: true,
        },
      },
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/test/setup.ts',
      // Las pruebas con muchos clics pasan de los 5 s por defecto cuando corren todas en paralelo.
      testTimeout: 15000,
      css: true,
    },
  }
})
