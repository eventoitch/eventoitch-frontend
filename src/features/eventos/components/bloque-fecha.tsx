import { partesFecha } from '../lib/formato'

/** Fecha como hoja de calendario: mes arriba, dia grande. `resaltar` marca lo de hoy o en curso. */
export function BloqueFecha({ fecha, resaltar = false }: { fecha: string; resaltar?: boolean }) {
  const { mes, dia, diaSemana } = partesFecha(fecha)
  return (
    <div
      className="flex w-14 shrink-0 flex-col overflow-hidden rounded-lg border bg-background text-center"
      title={diaSemana}
    >
      <span
        data-resaltar={resaltar}
        className="bg-muted py-0.5 text-xs font-medium text-muted-foreground data-[resaltar=true]:bg-primary data-[resaltar=true]:text-primary-foreground"
      >
        {mes}
      </span>
      <span className="py-1.5 text-2xl leading-none font-semibold tabular-nums">{dia}</span>
    </div>
  )
}
