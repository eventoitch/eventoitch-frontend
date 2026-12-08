import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

/** Grupo de campos con titulo e icono, para que un formulario largo se lea por partes. */
export function SeccionFormulario({
  titulo,
  icono: Icono,
  children,
}: {
  titulo: string
  icono: LucideIcon
  children: ReactNode
}) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-muted/30 p-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icono className="size-4" aria-hidden />
        </span>
        {titulo}
      </h3>
      {children}
    </section>
  )
}
