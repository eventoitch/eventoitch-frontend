import type { Key, ReactNode } from 'react'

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
    <div className="overflow-x-auto rounded border border-slate-200">
      <table aria-label={etiqueta} className="w-full text-left text-sm">
        <thead className="bg-slate-100">
          <tr>
            {columnas.map((columna) => (
              <th key={columna.titulo} scope="col" className="px-3 py-2 font-semibold">
                {columna.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((fila) => (
            <tr key={clave(fila)} className="border-t border-slate-200">
              {columnas.map((columna) => (
                <td key={columna.titulo} className="px-3 py-2">
                  {columna.celda(fila)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
