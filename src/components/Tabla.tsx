import type { Key, ReactNode } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export interface Columna<T> {
  titulo: string
  celda: (fila: T) => ReactNode
}

interface Props<T> {
  etiqueta: string
  columnas: Columna<T>[]
  filas: T[]
  clave: (fila: T) => Key
}

export function Tabla<T>({ etiqueta, columnas, filas, clave }: Props<T>) {
  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      <Table aria-label={etiqueta}>
        <TableHeader className="bg-muted/50">
          <TableRow>
            {columnas.map((columna) => (
              <TableHead key={columna.titulo} scope="col">
                {columna.titulo}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {filas.map((fila) => (
            <TableRow key={clave(fila)}>
              {columnas.map((columna) => (
                <TableCell key={columna.titulo}>{columna.celda(fila)}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
