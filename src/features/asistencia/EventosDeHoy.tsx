import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ClipboardCheck, UserCheck } from 'lucide-react'
import { Bloque, Falta } from '../../components/Diseno'
import { EstadoError } from '../../components/Estados'
import { hora } from '../../components/formato'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { registraAsistencia } from '../../roles/roles'
import { useRol } from '../../roles/useRol'
import { buscarEventos, type Evento } from '../eventos/api'
import { inscritosDeEvento, registrarAsistencia } from './api'
import { clasificarEventos, cubreDia, hoyISO } from './dia'

/**
 * Eventos del dia con un boton para registrar la asistencia. Al abrirlo se listan los inscritos y
 * cada uno se marca con "Registrar hoy": la fecha no se envia, el servidor usa el dia en curso.
 */
export function EventosDeHoy() {
  const puede = registraAsistencia(useRol().rol)
  const hoy = hoyISO()
  const [abierto, setAbierto] = useState<number | null>(null)
  // Misma clave que Vencimiento y Eventos: se reutiliza la cache, no se hace otra peticion.
  const consulta = useQuery({
    queryKey: ['eventos', 'lista', ''],
    queryFn: () => buscarEventos(''),
  })

  if (consulta.isPending) return <p className="text-sm text-muted-foreground">Buscando eventos…</p>
  if (consulta.isError)
    return (
      <p className="text-sm text-muted-foreground">No se pudieron cargar los eventos de hoy.</p>
    )

  const { hoyEv, proximos } = clasificarEventos(consulta.data, hoy)

  return (
    <Bloque
      etiqueta="Eventos de hoy"
      titulo="Eventos de hoy"
      descripcion={`Hoy es ${hoy}. La asistencia se registra para el día en curso.`}
    >
      {hoyEv.length === 0 ? (
        <p className="text-sm text-muted-foreground">No hay eventos programados para hoy.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {hoyEv.map((e) => (
            <TarjetaEvento
              key={e.idEvento}
              evento={e}
              hoy={hoy}
              puede={puede}
              abierto={abierto === e.idEvento}
              onAlternar={() => setAbierto(abierto === e.idEvento ? null : e.idEvento)}
            />
          ))}
        </ul>
      )}
      {proximos.length > 0 && (
        <p className="mt-4 text-sm text-muted-foreground">
          Próximos: {proximos.map((e) => e.titulo).join(', ')}. Su asistencia se registra el día del
          evento.
        </p>
      )}
    </Bloque>
  )
}

function TarjetaEvento({
  evento,
  hoy,
  puede,
  abierto,
  onAlternar,
}: {
  evento: Evento
  hoy: string
  puede: boolean
  abierto: boolean
  onAlternar: () => void
}) {
  const hoyHoras = (evento.agendas ?? [])
    .filter((p) => cubreDia(p, hoy))
    .map(
      (p) =>
        `${p.nombreEspacio ?? `Espacio ${p.espacioId}`} · ${hora(p.horaInicio)}–${hora(p.horaFin)}`,
    )

  return (
    <li className="rounded-lg border p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium">{evento.titulo}</p>
          <p className="text-sm text-muted-foreground">{hoyHoras.join(' · ')}</p>
        </div>
        {puede && (
          <Button
            variant={abierto ? 'secondary' : 'default'}
            aria-expanded={abierto}
            onClick={onAlternar}
          >
            <ClipboardCheck />
            {abierto ? 'Ocultar inscritos' : 'Registrar asistencia'}
          </Button>
        )}
      </div>
      {puede && abierto && <InscritosDelDia eventoId={evento.idEvento} hoy={hoy} />}
    </li>
  )
}

function InscritosDelDia({ eventoId, hoy }: { eventoId: number; hoy: string }) {
  const queryClient = useQueryClient()
  const inscritos = useQuery({
    queryKey: ['asistencia', 'inscritos', eventoId],
    queryFn: () => inscritosDeEvento(eventoId),
  })
  const registrar = useMutation({
    mutationFn: (inscripcionId: number) =>
      // Sin fecha: el servidor registra el dia en curso.
      registrarAsistencia({ inscripcionId, metodoValidacion: 'MANUAL', fecha: undefined }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['asistencia'] }),
  })

  if (inscritos.isPending)
    return <p className="mt-3 text-sm text-muted-foreground">Cargando inscritos…</p>
  if (inscritos.isError)
    return (
      <p className="mt-3 text-sm text-muted-foreground">No se pudieron cargar los inscritos.</p>
    )
  if (inscritos.data.length === 0)
    return <p className="mt-3 text-sm text-muted-foreground">Este evento no tiene inscritos.</p>

  return (
    <div className="mt-3 flex flex-col divide-y rounded-md border">
      {registrar.isError && (
        <div className="p-3">
          <EstadoError error={registrar.error} />
        </div>
      )}
      {inscritos.data.map((i) => {
        const registradaHoy = i.registros.some((r) => r.fecha === hoy)
        const enviando = registrar.isPending && registrar.variables === i.id
        return (
          <div key={i.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
            <p>
              Estudiante #{i.estudianteId}{' '}
              <span className="text-xs text-muted-foreground">· inscripción {i.id}</span>{' '}
              <Falta texto="falta agregar usuarios" />
            </p>
            {registradaHoy ? (
              <Badge variant="secondary">
                <UserCheck />
                Registrada hoy
              </Badge>
            ) : (
              <Button
                size="sm"
                variant="outline"
                disabled={registrar.isPending}
                aria-label={`Registrar asistencia de hoy: inscripción ${i.id}`}
                onClick={() => registrar.mutate(i.id)}
              >
                {enviando ? 'Registrando…' : 'Registrar hoy'}
              </Button>
            )}
          </div>
        )
      })}
    </div>
  )
}
