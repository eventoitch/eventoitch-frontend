import { EsqueletoTabla } from '@/shared/components/esqueletos'
import {
  CalendarCheckIcon,
  CloudRainIcon,
  FlagIcon,
  MoreHorizontalIcon,
  PlusIcon,
  SearchIcon,
  TicketIcon,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { ConfirmarDialog, type Confirmacion } from '@/shared/components/confirmar-dialog'
import { EstadoError } from '@/shared/components/estado-error'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { EstadoBadge, type Tono } from '@/shared/components/estado-badge'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/shared/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/shared/ui/input-group'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { ChipsCategoria } from '../components/chips-categoria'
import { imagenDeEvento } from '../lib/imagenes-portada'
import { EventoEditarDialog, EventoNuevoDialog } from '../components/evento-dialog'
import { ProgramacionDialog } from '../components/programacion-dialogs'
import { hoyLocal, proximaDe } from '../lib/catalogo'
import { modificable, nombreEstado } from '../lib/estados'
import { fechaCompleta, horario } from '../lib/formato'
import { useEventos } from '../queries/useEventos'
import {
  useDecidirEvento,
  useEliminarEvento,
  useFinalizarEvento,
  useMarcarEnRiesgo,
} from '../queries/useGestionEventos'
import { ESTADOS_EVENTO, type EstadoEvento, type Evento } from '../types/evento'

type Dialogo = { tipo: 'nuevo' } | { tipo: 'editar' | 'programar'; evento: Evento } | null

/**
 * Gestion de eventos (organizador y administrador) sobre ms-eventos: alta, edicion, programaciones,
 * riesgo, decision, finalizacion y baja. El servicio valida el rol y las reglas de cada accion.
 */
export function GestionEventosPage() {
  const [texto, setTexto] = useState('')
  const [estado, setEstado] = useState<EstadoEvento | ''>('')
  const [dialogo, setDialogo] = useState<Dialogo>(null)
  const [confirmacion, setConfirmacion] = useState<Confirmacion | null>(null)
  const [categoria, setCategoria] = useState(0)
  const eventos = useEventos()
  const eliminar = useEliminarEvento()
  const finalizar = useFinalizarEvento()
  const riesgo = useMarcarEnRiesgo()
  const decidir = useDecidirEvento()

  const avisos = (exito: string) => ({
    onSuccess: () => toast.success(exito),
    onError: (e: unknown) => toast.error(leerErrorApi(e).mensaje),
  })

  const acciones = (evento: Evento) => ({
    editar: () => setDialogo({ tipo: 'editar', evento }),
    programar: () => setDialogo({ tipo: 'programar', evento }),
    riesgo: () => riesgo.mutate(evento.idEvento, avisos('El evento quedó en riesgo')),
    mantener: () =>
      decidir.mutate(
        { id: evento.idEvento, datos: { accion: 'MANTENER' } },
        avisos('El evento se mantiene'),
      ),
    cancelar: () =>
      setConfirmacion({
        titulo: `¿Cancelar "${evento.titulo}"?`,
        detalle: 'Se liberan sus lugares y se avisa a los inscritos.',
        boton: 'Sí, cancelar evento',
        destructiva: true,
        alConfirmar: () =>
          decidir.mutate(
            { id: evento.idEvento, datos: { accion: 'CANCELAR' } },
            avisos('Se canceló el evento'),
          ),
      }),
    finalizar: () =>
      setConfirmacion({
        titulo: `¿Finalizar "${evento.titulo}"?`,
        detalle: 'Un evento finalizado ya no se puede modificar.',
        boton: 'Finalizar',
        alConfirmar: () => finalizar.mutate(evento.idEvento, avisos('Se finalizó el evento')),
      }),
    eliminar: () =>
      setConfirmacion({
        titulo: `¿Eliminar "${evento.titulo}"?`,
        detalle: 'Se da de baja y se liberan sus lugares.',
        boton: 'Sí, eliminar',
        destructiva: true,
        alConfirmar: () => eliminar.mutate(evento.idEvento, avisos('Se eliminó el evento')),
      }),
  })

  const buscado = texto.trim().toLocaleLowerCase('es')
  const filtrados = eventos.data?.filter(
    (e) =>
      (!estado || e.estado === estado) &&
      (!categoria || e.categoriaId === categoria) &&
      e.titulo.toLocaleLowerCase('es').includes(buscado),
  )
  const cerrar = () => setDialogo(null)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <InputGroup className="sm:max-w-xs">
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            aria-label="Buscar eventos"
            placeholder="Título del evento"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
        </InputGroup>
        <NativeSelect
          aria-label="Filtrar por estado"
          value={estado}
          onChange={(e) => setEstado(e.target.value as EstadoEvento | '')}
        >
          <NativeSelectOption value="">Todos los estados</NativeSelectOption>
          {ESTADOS_EVENTO.map((e) => (
            <NativeSelectOption key={e} value={e}>
              {nombreEstado(e)}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <Button className="sm:ml-auto" onClick={() => setDialogo({ tipo: 'nuevo' })}>
          <PlusIcon data-icon="inline-start" />
          Nuevo evento
        </Button>
      </div>

      <div className="flex flex-col gap-3 2xl:flex-row-reverse 2xl:items-center 2xl:justify-between">
        {eventos.data && <Resumen eventos={eventos.data} activo={estado} alElegir={setEstado} />}
        <ChipsCategoria valor={categoria} alCambiar={setCategoria} />
      </div>

      {eventos.isError ? (
        <EstadoError error={eventos.error} alReintentar={() => eventos.refetch()} />
      ) : !filtrados ? (
        <EsqueletoTabla />
      ) : filtrados.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TicketIcon />
            </EmptyMedia>
            <EmptyTitle>No hay eventos con esos filtros</EmptyTitle>
            <EmptyDescription>Prueba con otro título o estado.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Evento</TableHead>
                <TableHead className="hidden md:table-cell">Próxima fecha</TableHead>
                <TableHead className="hidden xl:table-cell">Horario</TableHead>
                <TableHead className="hidden xl:table-cell">Lugar</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="w-12">
                  <span className="sr-only">Acciones</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody aria-busy={eventos.isFetching}>
              {filtrados.map((evento) => (
                <Fila key={evento.idEvento} evento={evento} acciones={acciones(evento)} />
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {dialogo?.tipo === 'nuevo' && <EventoNuevoDialog alCerrar={cerrar} />}
      {dialogo?.tipo === 'editar' && (
        <EventoEditarDialog evento={dialogo.evento} alCerrar={cerrar} />
      )}
      {dialogo?.tipo === 'programar' && (
        <ProgramacionDialog evento={dialogo.evento} alCerrar={cerrar} />
      )}
      <ConfirmarDialog confirmacion={confirmacion} alCerrar={() => setConfirmacion(null)} />
    </div>
  )
}

function Fila({
  evento,
  acciones,
}: {
  evento: Evento
  acciones: Record<
    'editar' | 'programar' | 'riesgo' | 'mantener' | 'cancelar' | 'finalizar' | 'eliminar',
    () => void
  >
}) {
  const proxima = proximaDe(evento, hoyLocal())
  const abierto = modificable(evento)
  return (
    <TableRow>
      <TableCell className="whitespace-normal">
        <div className="flex items-center gap-3">
          <img
            src={imagenDeEvento(evento).src}
            alt=""
            loading="lazy"
            className="size-9 shrink-0 rounded-lg object-cover"
          />
          <div className="flex min-w-0 flex-col">
            <Link to={`/eventos/${evento.idEvento}`} className="font-medium hover:underline">
              {evento.titulo}
            </Link>
            <span className="text-xs text-muted-foreground">
              {evento.cupoMaximo !== null && `Cupo de ${evento.cupoMaximo}`}
              {evento.esAlAireLibre && ' · Al aire libre'}
            </span>
          </div>
        </div>
      </TableCell>
      <TableCell className="hidden md:table-cell">
        {proxima ? fechaCompleta(proxima.fechaInicio) : 'Sin fecha próxima'}
      </TableCell>
      <TableCell className="hidden xl:table-cell">{proxima ? horario(proxima) : '—'}</TableCell>
      <TableCell className="hidden xl:table-cell">{proxima?.nombreEspacio ?? '—'}</TableCell>
      <TableCell>
        <EstadoBadge tono={tonoEstado(evento.estado)}>{nombreEstado(evento.estado)}</EstadoBadge>
      </TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={`Acciones de ${evento.titulo}`}>
              <MoreHorizontalIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {abierto && (
              <>
                <DropdownMenuItem onSelect={acciones.editar}>Editar</DropdownMenuItem>
                <DropdownMenuItem onSelect={acciones.programar}>
                  Agregar programación
                </DropdownMenuItem>
                {evento.estado === 'EN_RIESGO' ? (
                  <DropdownMenuItem onSelect={acciones.mantener}>Mantener evento</DropdownMenuItem>
                ) : (
                  <DropdownMenuItem onSelect={acciones.riesgo}>Marcar en riesgo</DropdownMenuItem>
                )}
                <DropdownMenuItem onSelect={acciones.finalizar}>Finalizar</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={acciones.cancelar}>
                  Cancelar evento
                </DropdownMenuItem>
              </>
            )}
            <DropdownMenuItem variant="destructive" onSelect={acciones.eliminar}>
              Eliminar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  )
}

const RESUMEN: { estado: EstadoEvento | ''; etiqueta: string; icono: LucideIcon }[] = [
  { estado: '', etiqueta: 'Todos', icono: TicketIcon },
  { estado: 'PROGRAMADO', etiqueta: 'Programados', icono: CalendarCheckIcon },
  { estado: 'EN_RIESGO', etiqueta: 'En riesgo', icono: CloudRainIcon },
  { estado: 'FINALIZADO', etiqueta: 'Finalizados', icono: FlagIcon },
]

/** Cuantos eventos hay en cada estado; al elegir uno se filtra la tabla. */
function Resumen({
  eventos,
  activo,
  alElegir,
}: {
  eventos: Evento[]
  activo: EstadoEvento | ''
  alElegir: (estado: EstadoEvento | '') => void
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {RESUMEN.map(({ estado, etiqueta, icono: Icono }) => (
        <button
          key={etiqueta}
          type="button"
          aria-pressed={activo === estado}
          onClick={() => alElegir(estado)}
          className="flex cursor-pointer items-center gap-3 rounded-xl border bg-card p-3 text-left transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-primary aria-pressed:bg-accent"
        >
          <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icono className="size-5" aria-hidden />
          </span>
          <span className="flex flex-col">
            <span className="text-2xl font-semibold tabular-nums">
              {eventos.filter((e) => !estado || e.estado === estado).length}
            </span>
            <span className="text-xs text-muted-foreground">{etiqueta}</span>
          </span>
        </button>
      ))}
    </div>
  )
}

/** Color de la etiqueta segun lo que el estado le pide al organizador. */
function tonoEstado(estado: string): Tono {
  if (estado === 'CANCELADO' || estado === 'EN_RIESGO') return 'riesgo'
  if (estado === 'FINALIZADO') return 'neutro'
  if (estado === 'REPROGRAMADO') return 'espera'
  return 'bien'
}
