import type { ReactNode } from 'react'
import { Skeleton } from '@/shared/ui/skeleton'

/** Esqueletos con la forma del contenido que llega, para que la pagina no brinque al cargar. */
function Cargando({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">Cargando</span>
      {children}
    </div>
  )
}

const veces = (n: number) => Array.from({ length: n }, (_, i) => i)

export function EsqueletoTabla({ filas = 5 }: { filas?: number }) {
  return (
    <Cargando className="overflow-hidden rounded-xl border">
      <div className="border-b p-3">
        <Skeleton className="h-4 w-32" />
      </div>
      {veces(filas).map((i) => (
        <div key={i} className="flex items-center gap-4 border-b p-3 last:border-0">
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </div>
          <Skeleton className="hidden h-4 w-24 md:block" />
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="size-8" />
        </div>
      ))}
    </Cargando>
  )
}

export function EsqueletoLista({ filas = 3 }: { filas?: number }) {
  return (
    <Cargando className="flex flex-col gap-3">
      {veces(filas).map((i) => (
        <div key={i} className="flex items-center gap-4 rounded-xl border p-4">
          <Skeleton className="size-14 shrink-0 rounded-lg" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
      ))}
    </Cargando>
  )
}

export function EsqueletoTarjetas({ cantidad = 6 }: { cantidad?: number }) {
  return (
    <Cargando className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {veces(cantidad).map((i) => (
        <div key={i} className="overflow-hidden rounded-xl border">
          <Skeleton className="h-36 rounded-none" />
          <div className="flex flex-col gap-2 p-4">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </Cargando>
  )
}

export function EsqueletoCifras() {
  return (
    <Cargando className="grid grid-cols-3 gap-3">
      {veces(3).map((i) => (
        <div key={i} className="flex flex-col gap-2 rounded-xl border p-4">
          <Skeleton className="h-9 w-10" />
          <Skeleton className="h-3 w-full max-w-28" />
        </div>
      ))}
    </Cargando>
  )
}
