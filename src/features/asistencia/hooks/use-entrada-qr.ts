import { useCallback, useRef, useState } from 'react'
import { hoyLocal } from '@/features/eventos'
import { consultarCodigo } from '@/features/qr'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { clasificarLectura, type Lectura } from '../lib/lectura'
import { useInscritos, useRegistrar } from '../queries/useAsistencia'

export type Tono = 'exito' | 'aviso' | 'error'

export type Resultado = {
  id: number
  tono: Tono
  titulo: string
  detalle?: string
  estudianteId?: number
}

export type FaseEntrada =
  { fase: 'leyendo' } | { fase: 'procesando' } | { fase: 'resultado'; resultado: Resultado }

/** El mismo QR frente a la camara no se vuelve a procesar hasta pasado este tiempo. */
const REPETIDO_MS = 8000

const AVISOS: Record<Exclude<Lectura['tipo'], 'registrar'>, Pick<Resultado, 'tono' | 'titulo'>> = {
  'ya-registrado': { tono: 'aviso', titulo: 'Ya registró su entrada hoy' },
  'codigo-usado': { tono: 'aviso', titulo: 'Este código ya se usó' },
  'otro-evento': { tono: 'error', titulo: 'Este QR es de otro evento' },
}

/**
 * Entrada a un evento con QR: cada lectura se identifica en ms-qr sin gastarla, se descarta si no toca
 * registrarla y, si toca, se registra la asistencia de hoy. Lleva la fase y los ultimos resultados.
 */
export function useEntradaQr(eventoId: number) {
  const inscritos = useInscritos(eventoId)
  const registrar = useRegistrar()
  const [estado, setEstado] = useState<FaseEntrada>({ fase: 'leyendo' })
  const [historial, setHistorial] = useState<Resultado[]>([])
  const ultimo = useRef({ texto: '', hora: 0 })
  const folio = useRef(0)

  const terminar = (resultado: Omit<Resultado, 'id'>) => {
    const conId = { ...resultado, id: ++folio.current }
    setEstado({ fase: 'resultado', resultado: conId })
    setHistorial((h) => [conId, ...h].slice(0, 6))
    navigator.vibrate?.(resultado.tono === 'exito' ? 80 : [60, 60, 60])
  }

  const procesar = async (texto: string, lista: NonNullable<typeof inscritos.data>) => {
    try {
      const lectura = clasificarLectura(await consultarCodigo(texto), lista, hoyLocal())
      if (lectura.tipo === 'registrar') {
        await registrar.mutateAsync({
          inscripcionId: lectura.inscripcionId,
          metodoValidacion: 'QR',
          codigoHash: texto,
        })
        terminar({
          tono: 'exito',
          titulo: 'Entrada registrada',
          estudianteId: lectura.estudianteId,
        })
      } else {
        terminar({
          ...AVISOS[lectura.tipo],
          estudianteId: 'estudianteId' in lectura ? lectura.estudianteId : undefined,
        })
      }
    } catch (error) {
      terminar({
        tono: 'error',
        titulo: 'No se registró la entrada',
        detalle: leerErrorApi(error).mensaje,
      })
    }
  }

  const leer = (texto: string) => {
    const ahora = Date.now()
    const repetido = ultimo.current.texto === texto && ahora - ultimo.current.hora < REPETIDO_MS
    if (estado.fase !== 'leyendo' || !inscritos.data || repetido) return
    ultimo.current = { texto, hora: ahora }
    setEstado({ fase: 'procesando' })
    void procesar(texto, inscritos.data)
  }

  const siguiente = useCallback(() => setEstado({ fase: 'leyendo' }), [])

  return { estado, historial, inscritos, leer, siguiente }
}
