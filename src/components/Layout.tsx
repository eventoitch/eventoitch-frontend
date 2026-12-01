import { useMutation, useQueryClient } from '@tanstack/react-query'
import { NavLink, Outlet } from 'react-router'
import { cerrarSesion } from '../features/sesion/api'
import { tokenStore } from '../auth/tokenStore'
import { EstadoError } from './Estados'
import { botonSecundario } from './estilos'

const ENLACES = [
  { ruta: '/eventos', texto: 'Eventos' },
  { ruta: '/agenda', texto: 'Agenda' },
  { ruta: '/asistencia', texto: 'Asistencia' },
]

export function Layout() {
  const queryClient = useQueryClient()
  const salir = useMutation({
    mutationFn: cerrarSesion,
    onSuccess: () => {
      tokenStore.set(null)
      queryClient.clear()
    },
  })

  return (
    <div className="min-h-screen text-slate-900">
      <header className="border-b border-slate-200">
        <nav
          aria-label="Principal"
          className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-4 py-3"
        >
          <span className="text-lg font-bold">EventoITCH</span>
          {ENLACES.map((enlace) => (
            <NavLink
              key={enlace.ruta}
              to={enlace.ruta}
              className={({ isActive }) => (isActive ? 'font-semibold underline' : '')}
            >
              {enlace.texto}
            </NavLink>
          ))}
          <button
            type="button"
            className={`${botonSecundario} ml-auto`}
            disabled={salir.isPending}
            onClick={() => salir.mutate()}
          >
            Cerrar sesión
          </button>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl space-y-4 px-4 py-6">
        {salir.isError && <EstadoError error={salir.error} />}
        <Outlet />
      </main>
    </div>
  )
}
