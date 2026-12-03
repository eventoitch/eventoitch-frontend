import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { ClipboardCheck, QrCode, Trash2, UserCheck } from 'lucide-react'
import { Bloque, Falta, Metrica } from '../../components/Diseno'
import { EstadoCarga, EstadoVacio } from '../../components/Estados'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { gestiona } from '../../roles/roles'
import { useRol } from '../../roles/useRol'
import { corregirAsistencia, eliminarAsistencia, registrosDeEvento, type Asistencia } from './api'

/** Fecha y hora cortas: 2027-03-02T09:05:00 -> 2027-03-02 09:05. */
const fechaHora = (valor: string) => valor.replace('T', ' ').slice(0, 16)

/**
 * Registros reales de un evento (GET /api/asistencia/evento/{id}) con métricas, interruptor de
 * asistió y eliminar. Si el servicio no responde, se muestra una nota en vez de un error.
 */
export function RegistrosDeEvento({ eventoId }: { eventoId: number }) {
  const edita = gestiona(useRol().rol) // el docente solo consulta
  const queryClient = useQueryClient()
  // Se cargan solo al pedirlos: una peticion extra al entrar cambiaria las consultas de la pantalla.
  const [cargar, setCargar] = useState(false)
  const consulta = useQuery({
    queryKey: ['asistencia', 'registros', eventoId],
    queryFn: () => registrosDeEvento(eventoId),
    retry: false,
    enabled: cargar,
  })
  const refrescar = () => queryClient.invalidateQueries({ queryKey: ['asistencia'] })
  const corregir = useMutation({
    mutationFn: ({ id, asistio }: { id: number; asistio: boolean }) =>
      corregirAsistencia(id, asistio),
    onSuccess: refrescar,
  })
  const eliminar = useMutation({
    mutationFn: (id: number) => eliminarAsistencia(id),
    onSuccess: refrescar,
  })

  if (!cargar) {
    return (
      <Bloque titulo="Registros" descripcion="Cada registro es un día asistido por un estudiante.">
        <Button variant="outline" onClick={() => setCargar(true)}>
          <ClipboardCheck />
          Ver registros
        </Button>
      </Bloque>
    )
  }
  if (consulta.isPending) return <EstadoCarga />
  if (consulta.isError) {
    return (
      <Bloque titulo="Registros">
        <p className="text-sm text-muted-foreground">
          No se pudieron cargar los registros de este evento.
        </p>
      </Bloque>
    )
  }

  const activos = consulta.data.filter((a) => a.estatus !== 0)
  const qr = activos.filter((a) => a.metodoValidacion === 'QR').length
  const manual = activos.length - qr
  const asistieron = activos.filter((a) => a.asistio).length

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-3">
        <Metrica titulo="Asistentes confirmados" valor={asistieron} />
        <Metrica titulo="Registros" valor={activos.length} />
        <Metrica titulo="Por QR / manual" valor={`${qr} / ${manual}`} />
      </div>

      <Bloque titulo="Registros" descripcion="Cada registro es un día asistido por un estudiante.">
        {activos.length === 0 ? (
          <EstadoVacio mensaje="Aún no hay asistencias registradas." />
        ) : (
          <ul className="flex flex-col divide-y">
            {activos.map((a) => (
              <FilaRegistro
                key={a.idAsistencia}
                registro={a}
                onCorregir={(asistio) => corregir.mutate({ id: a.idAsistencia, asistio })}
                onEliminar={() => {
                  // Confirmación nativa, igual que en Agenda.
                  if (window.confirm('¿Eliminar este registro de asistencia?'))
                    eliminar.mutate(a.idAsistencia)
                }}
                ocupado={corregir.isPending || eliminar.isPending}
                editable={edita}
              />
            ))}
          </ul>
        )}
      </Bloque>
    </>
  )
}

function FilaRegistro({
  registro,
  onCorregir,
  onEliminar,
  ocupado,
  editable,
}: {
  registro: Asistencia
  onCorregir: (asistio: boolean) => void
  onEliminar: () => void
  ocupado: boolean
  editable: boolean
}) {
  const esQr = registro.metodoValidacion === 'QR'
  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="font-medium">
          Estudiante #{registro.estudianteId} <Falta texto="falta agregar usuarios" />
        </p>
        <p className="text-xs text-muted-foreground">
          Inscripción #{registro.inscripcionId} · {registro.fecha}
          {registro.fechaHoraEntrada ? ` · ${fechaHora(registro.fechaHoraEntrada)}` : ''}
        </p>
      </div>
      <Badge variant="outline">
        {esQr ? <QrCode /> : <UserCheck />}
        {esQr ? 'QR' : 'Manual'}
      </Badge>
      {editable ? (
        <>
          <label className="flex items-center gap-2 text-sm">
            <Switch
              checked={!!registro.asistio}
              disabled={ocupado}
              onCheckedChange={(v) => onCorregir(v)}
              aria-label={`Asistió: registro ${registro.idAsistencia}`}
            />
            Asistió
          </label>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Eliminar registro ${registro.idAsistencia}`}
            disabled={ocupado}
            onClick={onEliminar}
          >
            <Trash2 />
          </Button>
        </>
      ) : (
        <Badge variant={registro.asistio ? 'secondary' : 'outline'}>
          {registro.asistio ? 'Asistió' : 'No asistió'}
        </Badge>
      )}
    </li>
  )
}
