import type { ComponentProps, ReactNode } from 'react'

/**
 * Tarjeta con la forma de un boleto: talon a la izquierda, linea de corte con muescas y contenido.
 * Es la firma visual de EventoITCH para lo que el usuario "tiene": inscripciones y constancias.
 */
export function TarjetaBoleto({
  talon,
  children,
  ...props
}: ComponentProps<'article'> & { talon: ReactNode }) {
  return (
    <article {...props} className="flex overflow-hidden rounded-2xl border bg-card">
      <div className="flex w-20 shrink-0 flex-col items-center justify-center bg-accent/60 p-2 sm:w-28">
        {talon}
      </div>
      <div className="relative border-l-2 border-dashed" aria-hidden>
        <span className="absolute -top-2.5 -left-2.75 size-5 rounded-full border bg-background" />
        <span className="absolute -bottom-2.5 -left-2.75 size-5 rounded-full border bg-background" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 sm:flex-row sm:items-center">
        {children}
      </div>
    </article>
  )
}
