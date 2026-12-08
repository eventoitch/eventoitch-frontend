import { MoreHorizontalIcon, UsersIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { useEventos, type Evento } from '@/features/eventos'
import { NombreEstudiante } from '@/features/usuarios'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/ui/alert-dialog'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/shared/ui/empty'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { Skeleton } from '@/shared/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { ToggleGroup, ToggleGroupItem } from '@/shared/ui/toggle-group'
import { ESTADOS } from '../lib/estados'
import {
  contarPorEstado,
  fechaInscripcion,
  filtrarPorEstado,
  type FiltroEstado,
} from '../lib/gestion'
import {
  useCambiarEstado,
  useCancelarDeEvento,
  useInscripcionesDeEvento,
  useResolverSolicitud,
} from '../queries/useInscripcionesEvento'
import type { EstadoInscripcion, Inscripcion } from '../types/inscripcion'

const FILTROS: { valor: FiltroEstado; etiqueta: string }[] = [
  { valor: 'TODOS', etiqueta: 'Todas' },
  { valor: 'PENDIENTE', etiqueta: 'Pendientes' },
  { valor: 'INSCRITO', etiqueta: 'Inscritos' },
  { valor: 'EN_LISTA_ESPERA', etiqueta: 'Lista de espera' },
  { valor: 'CANCELADO', etiqueta: 'Canceladas' },
]

const VARIANTES: Partial<Record<EstadoInscripcion, 'default' | 'secondary' | 'outline'>> = {
  INSCRITO: 'default',
  EN_LISTA_ESPERA: 'secondary',
  PENDIENTE: 'secondary',
}

/**
 * Inscritos por evento para organizadores y administradores (ms-inscripciones): elegir el evento,
 * filtrar por estado, mover entre inscrito y lista de espera, y cancelar. El servicio valida el cupo y,
 * al cancelar a un inscrito, promueve al primero de la lista de espera.
 */
export function InscripcionesGestionPage() {
  const eventos = useEventos()
  const [eventoId, setEventoId] = useState<number>()

  if (eventos.isError) {
    return (
      <Alert variant="destructive">
        <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
          {leerErrorApi(eventos.error).mensaje}
          <Button variant="outline" size="sm" onClick={() => eventos.refetch()}>
            Reintentar
          </Button>
        </AlertDescription>
      </Alert>
    )
  }
  if (!eventos.data) return <Skeleton className="h-72 rounded-xl" aria-busy="true" />

  const ordenados = [...eventos.data].sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'))
  const evento = ordenados.find((e) => e.idEvento === eventoId)
  return (
    <div className="flex flex-col gap-4">
      <NativeSelect
        aria-label="Evento"
        className="w-full sm:max-w-md"
        value={eventoId ?? ''}
        onChange={(e) => setEventoId(e.target.value ? Number(e.target.value) : undefined)}
      >
        <NativeSelectOption value="">Elige un evento</NativeSelectOption>
        {ordenados.map((e) => (
          <NativeSelectOption key={e.idEvento} value={e.idEvento}>
            {e.titulo}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {evento ? (
        <InscritosDelEvento key={evento.idEvento} evento={evento} />
      ) : (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <UsersIcon />
            </EmptyMedia>
            <EmptyTitle>Elige un evento</EmptyTitle>
            <EmptyDescription>Verás a sus inscritos y su lista de espera.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  )
}

function InscritosDelEvento({ evento }: { evento: Evento }) {
  const inscripciones = useInscripcionesDeEvento(evento.idEvento)
  const cambiar = useCambiarEstado(evento.idEvento)
  const cancelar = useCancelarDeEvento(evento.idEvento)
  const resolver = useResolverSolicitud(evento.idEvento)
  const [filtro, setFiltro] = useState<FiltroEstado>('TODOS')
  const [paraCancelar, setParaCancelar] = useState<Inscripcion | null>(null)

  function moverA(inscripcion: Inscripcion, estado: 'INSCRITO' | 'EN_LISTA_ESPERA') {
    cambiar.mutate(
      { id: inscripcion.id, estado },
      {
        onSuccess: () => toast.success(`La inscripción quedó como ${ESTADOS[estado].etiqueta}`),
        onError: (e) => toast.error(leerErrorApi(e).mensaje),
      },
    )
  }

  function decidir(inscripcion: Inscripcion, decision: 'autorizar' | 'rechazar') {
    resolver.mutate(
      { id: inscripcion.id, decision },
      {
        onSuccess: () =>
          toast.success(decision === 'autorizar' ? 'Solicitud autorizada' : 'Solicitud rechazada'),
        onError: (e) => toast.error(leerErrorApi(e).mensaje),
      },
    )
  }

  function confirmarCancelar() {
    if (!paraCancelar) return
    cancelar.mutate(paraCancelar.id, {
      onSuccess: () => toast.success('Se canceló la inscripción'),
      onError: (e) => toast.error(leerErrorApi(e).mensaje),
    })
  }

  if (inscripciones.isError) {
    return (
      <Alert variant="destructive">
        <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
          {leerErrorApi(inscripciones.error).mensaje}
          <Button variant="outline" size="sm" onClick={() => inscripciones.refetch()}>
            Reintentar
          </Button>
        </AlertDescription>
      </Alert>
    )
  }
  if (!inscripciones.data) return <Skeleton className="h-72 rounded-xl" aria-busy="true" />

  const conteo = contarPorEstado(inscripciones.data)
  const visibles = filtrarPorEstado(inscripciones.data, filtro)
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <ToggleGroup
          type="single"
          variant="outline"
          aria-label="Filtrar por estado"
          value={filtro}
          onValueChange={(v) => v && setFiltro(v as FiltroEstado)}
        >
          {FILTROS.map(({ valor, etiqueta }) => (
            <ToggleGroupItem key={valor} value={valor} className="px-3">
              {etiqueta}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <p className="text-sm text-muted-foreground">
          {conteo.INSCRITO ?? 0} inscritos
          {evento.cupoMaximo !== null && ` de ${evento.cupoMaximo} lugares`} ·{' '}
          {conteo.EN_LISTA_ESPERA ?? 0} en lista de espera
        </p>
      </div>

      {visibles.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <UsersIcon />
            </EmptyMedia>
            <EmptyTitle>
              {inscripciones.data.length === 0
                ? 'Nadie se ha inscrito a este evento'
                : 'No hay inscripciones con ese estado'}
            </EmptyTitle>
            <EmptyDescription>
              Las inscripciones aparecen aquí en cuanto se registran.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Participante</TableHead>
                <TableHead className="hidden md:table-cell">Fecha de inscripción</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="w-12">
                  <span className="sr-only">Acciones</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody aria-busy={inscripciones.isFetching}>
              {visibles.map((inscripcion) => (
                <TableRow key={inscripcion.id}>
                  <TableCell>
                    <NombreEstudiante id={inscripcion.estudianteId} />
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">
                    {fechaInscripcion(inscripcion.fechaInscripcion)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={VARIANTES[inscripcion.estado] ?? 'outline'}>
                      {ESTADOS[inscripcion.estado].etiqueta}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {inscripcion.estado === 'PENDIENTE' ? (
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          disabled={resolver.isPending}
                          onClick={() => decidir(inscripcion, 'autorizar')}
                        >
                          Autorizar
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={resolver.isPending}
                          onClick={() => decidir(inscripcion, 'rechazar')}
                        >
                          Rechazar
                        </Button>
                      </div>
                    ) : (
                      <Acciones
                        inscripcion={inscripcion}
                        alMover={(estado) => moverA(inscripcion, estado)}
                        alCancelar={() => setParaCancelar(inscripcion)}
                      />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <AlertDialog
        open={paraCancelar !== null}
        onOpenChange={(abierto) => !abierto && setParaCancelar(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Cancelar esta inscripción?</AlertDialogTitle>
            <AlertDialogDescription>
              Se libera su lugar en {evento.titulo}. Si estaba inscrito, el primero de la lista de
              espera pasa a inscrito.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Conservar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmarCancelar}>
              Sí, cancelar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

interface AccionesProps {
  inscripcion: Inscripcion
  alMover: (estado: 'INSCRITO' | 'EN_LISTA_ESPERA') => void
  alCancelar: () => void
}

/** Solo las inscripciones vigentes se mueven o cancelan; el servicio no cambia las demas. */
function Acciones({ inscripcion, alMover, alCancelar }: AccionesProps) {
  const { estado } = inscripcion
  if (estado !== 'INSCRITO' && estado !== 'EN_LISTA_ESPERA') return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Acciones de la inscripción ${inscripcion.id}`}
        >
          <MoreHorizontalIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {estado === 'INSCRITO' ? (
          <DropdownMenuItem onSelect={() => alMover('EN_LISTA_ESPERA')}>
            Mover a lista de espera
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem onSelect={() => alMover('INSCRITO')}>Pasar a inscrito</DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={alCancelar}>
          Cancelar inscripción
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
