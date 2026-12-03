import { MenuSesion } from '@/features/auth'
import { Marca } from '@/shared/components/marca'
import { ModeToggle } from '@/shared/components/mode-toggle'

/** Inicio provisional: encabezado con la sesion. PENDIENTE: contenido del inicio. */
export default function App() {
  return (
    <div className="min-h-dvh">
      <header className="flex items-center justify-between border-b border-border px-6 py-4">
        <Marca />
        <div className="flex items-center gap-4">
          <MenuSesion />
          <ModeToggle />
        </div>
      </header>
      <main className="px-6 py-10">
        <h1 className="font-heading text-2xl font-semibold">Inicio</h1>
      </main>
    </div>
  )
}
