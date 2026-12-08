import { DropletsIcon, WindIcon } from 'lucide-react'
import type { ConsultaClima } from '../types/consulta-clima'
import { IconoClima } from './icono-clima'

function aspecto({ condicionClimatica, probabilidadLluvia }: ConsultaClima) {
  const condicion = condicionClimatica.toLowerCase()
  if (/torment|el[eé]ctric/.test(condicion)) {
    return { cielo: 'tormenta' as const, fondo: 'bg-slate-800' }
  }
  if (/llu|llov/.test(condicion) || probabilidadLluvia >= 60) {
    return { cielo: 'lluvia' as const, fondo: 'bg-slate-700' }
  }
  if (/nub/.test(condicion)) return { cielo: 'nube' as const, fondo: 'bg-slate-600' }
  return { cielo: 'sol' as const, fondo: 'bg-primary dark:bg-blue-900' }
}

/** Pronostico al estilo de los widgets del telefono: temperatura grande sobre un fondo segun el cielo. */
export function WidgetClima({ consulta, titulo }: { consulta: ConsultaClima; titulo: string }) {
  const { cielo, fondo } = aspecto(consulta)
  return (
    <div className={`flex w-full flex-col gap-3 rounded-xl p-5 text-white ${fondo}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{titulo}</p>
          <p className="text-5xl font-light tabular-nums">{Math.round(consulta.temperatura)}°</p>
        </div>
        <IconoClima cielo={cielo} className="size-20 shrink-0" />
      </div>
      <p className="text-sm font-medium">{consulta.condicionClimatica}</p>
      <div className="grid gap-1 border-t border-white/25 pt-3 text-sm">
        <span className="flex items-center gap-2">
          <DropletsIcon className="size-4" aria-hidden />
          {consulta.probabilidadLluvia} % de lluvia
        </span>
        <span className="flex items-center gap-2">
          <WindIcon className="size-4" aria-hidden />
          Viento de {Math.round(consulta.velocidadViento)} km/h
        </span>
      </div>
    </div>
  )
}
