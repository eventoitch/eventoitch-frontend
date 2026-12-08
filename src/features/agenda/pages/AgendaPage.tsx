import { EsqueletoTabla } from '@/shared/components/esqueletos'
import {
  CalendarDaysIcon,
  ClockIcon,
  MapPinIcon,
  MoreHorizontalIcon,
  PlusIcon,
  SearchIcon,
} from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  BloqueFecha,
  CambiarLugarDialog,
  fechaCompleta,
  horario,
  ProgramacionDialog,
  ReprogramarDialog,
  useDecidirEvento,
  type ValoresProgramacion,
} from '@/features/eventos'
import { ConfirmarDialog, type Confirmacion } from '@/shared/components/confirmar-dialog'
import { EstadoError } from '@/shared/components/estado-error'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { useRetardado } from '@/shared/lib/use-retardado'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/shared/ui/empty'
import { Input } from '@/shared/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/shared/ui/input-group'
import { Spinner } from '@/shared/ui/spinner'
import { Table, TableBody, TableCell, TableRow } from '@/shared/ui/table'
import type { Reserva } from '../api/agendaApi'
import { useAgendas, useDisponibilidad } from '../queries/useAgenda'

type Dialogo = { tipo: 'nueva' } | { tipo: 'reprogramar' | 'lugar'; reserva: Reserva } | null

const titulo = (r: Reserva) => r.tituloEvento ?? `Evento ${r.eventoId}`
const lugar = (r: Reserva) => r.nombreEspacio ?? `Lugar ${r.espacioId}`

/**
 * Agenda (organizador y administrador): consulta las reservas en ms-agenda. Los cambios pasan por
 * ms-eventos, que aplica sus reglas (estado, cupo y lugar) antes de tocar la agenda.
 */
export function AgendaPage() {
  const [texto, setTexto] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [dialogo, setDialogo] = useState<Dialogo>(null)
  const [confirmacion, setConfirmacion] = useState<Confirmacion | null>(null)
  const evento = useRetardado(texto).trim()
  const agendas = useAgendas({
    ...(evento && { evento }),
    ...(desde && { fechaDesde: desde }),
    ...(hasta && { fechaHasta: hasta }),
  })
  const decidir = useDecidirEvento()
  const cerrar = () => setDialogo(null)

  const quitar = (reserva: Reserva) =>
    setConfirmacion({
      titulo: '¿Quitar esta programación?',
      detalle: `${titulo(reserva)} en ${lugar(reserva)}. Si es la única, el evento queda cancelado.`,
      boton: 'Sí, quitar',
      destructiva: true,
      alConfirmar: () =>
        decidir.mutate(
          { id: reserva.eventoId, datos: { accion: 'CANCELAR', agendaId: reserva.idAgenda } },
          {
            onSuccess: () => toast.success('Se quitó la programación'),
            onError: (e) => toast.error(leerErrorApi(e).mensaje),
          },
        ),
    })

  const ordenadas = agendas.data?.toSorted((a, b) =>
    `${a.fechaInicio}${a.horaInicio}`.localeCompare(`${b.fechaInicio}${b.horaInicio}`),
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <InputGroup className="lg:max-w-xs">
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            aria-label="Buscar por evento"
            placeholder="Título del evento"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
        </InputGroup>
        <Input
          type="date"
          aria-label="Desde"
          className="lg:w-40"
          value={desde}
          onChange={(e) => setDesde(e.target.value)}
        />
        <Input
          type="date"
          aria-label="Hasta"
          className="lg:w-40"
          value={hasta}
          onChange={(e) => setHasta(e.target.value)}
        />
        <Button className="lg:ml-auto" onClick={() => setDialogo({ tipo: 'nueva' })}>
          <PlusIcon data-icon="inline-start" />
          Nueva programación
        </Button>
      </div>

      {agendas.isError ? (
        <EstadoError error={agendas.error} alReintentar={() => agendas.refetch()} />
      ) : !ordenadas ? (
        <EsqueletoTabla />
      ) : ordenadas.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CalendarDaysIcon />
            </EmptyMedia>
            <EmptyTitle>No hay programaciones con esos filtros</EmptyTitle>
            <EmptyDescription>Prueba con otro evento o rango de fechas.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div
          className="grid items-start gap-x-6 gap-y-5 xl:grid-cols-2 min-[1800px]:grid-cols-3"
          aria-busy={agendas.isFetching}
        >
          {porDia(ordenadas).map(([fecha, reservas]) => (
            <section key={fecha} aria-label={fechaCompleta(fecha)} className="flex gap-4">
              <div className="hidden sm:block">
                <BloqueFecha fecha={fecha} />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <h2 className="font-semibold first-letter:uppercase">{fechaCompleta(fecha)}</h2>
                <div className="overflow-hidden rounded-xl border bg-card">
                  <Table>
                    <TableBody>
                      {reservas.map((reserva) => (
                        <TableRow key={reserva.idAgenda}>
                          <TableCell className="w-36 pl-4">
                            <span className="flex items-center gap-1.5 text-sm font-medium text-primary">
                              <ClockIcon className="size-4" aria-hidden />
                              {horario(reserva)}
                            </span>
                          </TableCell>
                          <TableCell className="whitespace-normal">
                            <span className="block font-medium">{titulo(reserva)}</span>
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <MapPinIcon className="size-3.5" aria-hidden />
                              {lugar(reserva)}
                            </span>
                          </TableCell>
                          <TableCell className="w-12">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  aria-label={`Acciones de ${titulo(reserva)}`}
                                >
                                  <MoreHorizontalIcon />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onSelect={() => setDialogo({ tipo: 'reprogramar', reserva })}
                                >
                                  Reprogramar
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onSelect={() => setDialogo({ tipo: 'lugar', reserva })}
                                >
                                  Cambiar lugar
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  variant="destructive"
                                  onSelect={() => quitar(reserva)}
                                >
                                  Quitar programación
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </section>
          ))}
        </div>
      )}

      {dialogo?.tipo === 'nueva' && (
        <ProgramacionDialog
          alCerrar={cerrar}
          ayuda={(valores) => <Disponibilidad valores={valores} />}
        />
      )}
      {dialogo?.tipo === 'reprogramar' && (
        <ReprogramarDialog
          idEvento={dialogo.reserva.eventoId}
          agenda={dialogo.reserva}
          alCerrar={cerrar}
        />
      )}
      {dialogo?.tipo === 'lugar' && (
        <CambiarLugarDialog
          idEvento={dialogo.reserva.eventoId}
          agenda={dialogo.reserva}
          alCerrar={cerrar}
        />
      )}
      <ConfirmarDialog confirmacion={confirmacion} alCerrar={() => setConfirmacion(null)} />
    </div>
  )
}

/** Reservas ya ordenadas, agrupadas por su dia de inicio. */
function porDia(reservas: Reserva[]) {
  const dias = new Map<string, Reserva[]>()
  for (const reserva of reservas) {
    dias.set(reserva.fechaInicio, [...(dias.get(reserva.fechaInicio) ?? []), reserva])
  }
  return [...dias]
}

/** Pregunta a ms-agenda si el lugar esta libre en la franja capturada. */
function Disponibilidad({ valores }: { valores: ValoresProgramacion }) {
  const { espacioId, fechaInicio, fechaFin, horaInicio, horaFin } = valores
  const completa = Boolean(Number(espacioId) && fechaInicio && horaInicio && horaFin > horaInicio)
  const consulta = useDisponibilidad({
    espacioId: Number(espacioId),
    fechaInicio,
    fechaFin: fechaFin || undefined,
    horaInicio,
    horaFin,
  })
  return (
    <div className="flex flex-col items-start gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={!completa || consulta.isFetching}
        onClick={() => consulta.refetch()}
      >
        {consulta.isFetching && <Spinner data-icon="inline-start" />}
        Consultar disponibilidad
      </Button>
      {consulta.isError && <EstadoError error={consulta.error} />}
      {consulta.data && (
        <Alert variant={consulta.data.disponible ? 'default' : 'destructive'} role="status">
          <AlertDescription>
            {consulta.data.disponible
              ? 'El lugar está disponible.'
              : `Ocupado por: ${consulta.data.conflictos.map(titulo).join(', ')}.`}
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
