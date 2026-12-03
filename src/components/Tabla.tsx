import type { Key, ReactNode } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

export interface Columna<T> {
  titulo: string
  celda: (fila: T) => ReactNode
}

interface Props<T> {
  etiqueta: string
  columnas: Columna<T>[]
  filas: T[]
  clave: (fila: T) => Key
  /** En pantallas chicas cada fila se muestra como un bloque, sin desplazamiento horizontal. */
  apilable?: boolean
}

export function Tabla<T>({ etiqueta, columnas, filas, clave, apilable }: Props<T>) {
  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      <Table aria-label={etiqueta} className={cn(apilable && 'max-md:block')}>
        <TableHeader className={cn('bg-muted/50', apilable && 'max-md:sr-only')}>
          <TableRow>
            {columnas.map((columna) => (
              <TableHead key={columna.titulo} scope="col" className={cn(apilable && 'px-4')}>
                {columna.titulo}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody className={cn(apilable && 'max-md:block')}>
          {filas.map((fila) => (
            <TableRow key={clave(fila)} className={cn(apilable && 'max-md:block max-md:py-2')}>
              {columnas.map((columna) => (
                <TableCell
                  key={columna.titulo}
                  data-titulo={columna.titulo}
                  className={cn(
                    apilable &&
                      'px-4 py-3 max-md:flex max-md:items-center max-md:justify-between max-md:gap-4 max-md:py-1.5 max-md:text-right max-md:whitespace-normal max-md:before:text-left max-md:before:text-xs max-md:before:text-muted-foreground max-md:before:content-[attr(data-titulo)]',
                  )}
                >
                  {columna.celda(fila)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
