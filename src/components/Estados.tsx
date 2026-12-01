import { aApiError } from '../api/errores'

export function EstadoCarga({ mensaje = 'Cargando…' }: { mensaje?: string }) {
  return (
    <p role="status" className="py-6 text-center text-slate-500">
      {mensaje}
    </p>
  )
}

export function EstadoVacio({ mensaje }: { mensaje: string }) {
  return (
    <p className="rounded border border-dashed border-slate-300 py-6 text-center text-slate-500">
      {mensaje}
    </p>
  )
}

/** Muestra el mensaje del error, venga en el formato que venga. */
export function EstadoError({ error }: { error: unknown }) {
  const { mensaje, detalles } = aApiError(error)
  return (
    <div role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-red-800">
      <p>{mensaje}</p>
      {detalles.length > 0 && (
        <ul className="mt-1 list-disc pl-5 text-sm">
          {detalles.map((d, i) => (
            <li key={i}>{d.campo ? `${d.campo}: ${d.mensaje}` : d.mensaje}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
