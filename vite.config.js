import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      "/api/categorias": {
        target: "https://ms-categorias-dmfpaebye7e9a0gm.norwayeast-01.azurewebsites.net",
        changeOrigin: true,
      },
      "/api/inscripciones": {
        target: "https://eventoitch-ms-inscripciones-production.up.railway.app",
        changeOrigin: true,
      },
      "/api/constancias": {
        target: "https://eventoitch-ms-constancias.onrender.com",
        changeOrigin: true,
      },
    },
  },
})