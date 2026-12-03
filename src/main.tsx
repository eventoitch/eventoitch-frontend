import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { queryClient } from './app/queryClient'
import { router } from './app/router'
import { MODO_LECTURA, instalarSoloLectura } from './dev/lectura'
import { RolProvider } from './roles/RolProvider'
import './index.css'

// Datos de prueba solo en `npm run dev:prueba`; el build de produccion no incluye este bloque.
if (import.meta.env.DEV && import.meta.env.MODE === 'datos-prueba') {
  const { instalarDatosPrueba } = await import('./dev/datosPrueba')
  instalarDatosPrueba()
}

// Sin login y solo GET contra produccion: `npm run dev:lectura`.
if (MODO_LECTURA) instalarSoloLectura()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RolProvider>
        <RouterProvider router={router} />
      </RolProvider>
    </QueryClientProvider>
  </StrictMode>,
)
