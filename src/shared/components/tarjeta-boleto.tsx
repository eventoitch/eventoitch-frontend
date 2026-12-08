import type { ComponentProps, ReactNode } from 'react'

/** Fila de lo que el usuario "tiene" (inscripciones, constancias): talon y contenido. */
export function TarjetaBoleto({
  talon,
  children,
  ...props
}: ComponentProps<'article'> & { talon: ReactNode }) {
  return (
    <article {...props} className="flex overflow-hidden rounded-xl border bg-card">
      <div className="flex w-20 shrink-0 flex-col items-center justify-center border-r p-2 sm:w-28">
        {talon}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 sm:flex-row sm:items-center">
        {children}
      </div>
    </article>
  )
}
