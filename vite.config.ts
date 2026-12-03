/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import { eurekaLectura } from './dev/eurekaLectura.ts'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  const entorno = loadEnv(mode, process.cwd(), '')
  // ms-usuarios se consume directo (no por el Gateway local) para probar contra produccion.
  const usuariosUrl =
    env.VITE_USUARIOS_URL ||
    'https://eventoitch-ms-usuarios-production-3facf849.up.railway.app'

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
        // Debe ir antes de '/api': Vite usa la primera ruta que coincida.
        '/api/v1/usuarios': {
          target: usuariosUrl,
          changeOrigin: true,
          secure: true,
        },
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
