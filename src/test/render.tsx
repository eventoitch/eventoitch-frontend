import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { Toaster } from '@/shared/components/toaster'
import { TooltipProvider } from '@/shared/ui/tooltip'

/** Muestra la ruta a la que se navego (y de donde venia), para comprobar redirecciones. */
function RutaActual() {
  const { pathname, state } = useLocation()
  const desde = (state as { desde?: string } | null)?.desde
  return (
    <p>
      ruta {pathname}
      {desde && ` desde ${desde}`}
    </p>
  )
}

interface Opciones {
  state?: unknown
  /** Patron de la ruta cuando lleva parametros, por ejemplo "/eventos/:id". */
  patron?: string
}

/** Monta una pagina en su ruta con router, React Query, tooltips y toasts, como en la app. */
export function renderPagina(ruta: string, pagina: ReactNode, { state, patron }: Opciones = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <MemoryRouter initialEntries={[{ pathname: ruta, state }]}>
          <Routes>
            <Route path={patron ?? ruta} element={pagina} />
            <Route path="*" element={<RutaActual />} />
          </Routes>
        </MemoryRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>,
  )
}
