import {
  CloudIcon,
  CloudLightningIcon,
  CloudRainIcon,
  DropletsIcon,
  SunIcon,
  WindIcon,
} from 'lucide-react'
import type { ConsultaClima } from '../types/consulta-clima'

function aspecto({ condicionClimatica, probabilidadLluvia }: ConsultaClima) {
  const condicion = condicionClimatica.toLowerCase()
  if (/torment|el[eé]ctric/.test(condicion)) {
    return { Icono: CloudLightningIcon, fondo: 'from-slate-800 to-indigo-900' }
  }
  if (/llu|llov/.test(condicion) || probabilidadLluvia >= 60) {
    return { Icono: CloudRainIcon, fondo: 'from-slate-700 to-blue-800' }
  }
  if (/nub/.test(condicion)) return { Icono: CloudIcon, fondo: 'from-slate-600 to-sky-700' }
  return { Icono: SunIcon, fondo: 'from-blue-700 to-sky-600' }
}

/** Pronostico al estilo de los widgets del telefono: temperatura grande sobre un fondo segun el cielo. */
export function WidgetClima({ consulta, titulo }: { consulta: ConsultaClima; titulo: string }) {
  const { Icono, fondo } = aspecto(consulta)
  return (
    <div
      className={`flex w-full max-w-xs flex-col gap-3 rounded-3xl bg-linear-to-br p-5 text-white shadow-lg ${fondo}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{titulo}</p>
          <p className="text-5xl font-light tabular-nums">{Math.round(consulta.temperatura)}°</p>
        </div>
        <Icono className="size-12 shrink-0" aria-hidden />
      </div>
      <p className="text-sm font-medium">{consulta.condicionClimatica}</p>
      <div className="grid gap-1 rounded-2xl bg-white/15 p-3 text-sm">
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
