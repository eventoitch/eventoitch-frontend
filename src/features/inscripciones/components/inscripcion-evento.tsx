import { useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { RUTAS_AUTH, useSesion, type Rol } from '@/features/auth'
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
  AlertDialogTrigger,
} from '@/shared/ui/alert-dialog'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { Spinner } from '@/shared/ui/spinner'
import {
  useCancelarInscripcion,
  useInscribirse,
  useMisInscripciones,
} from '../queries/useInscripciones'
import type { EstadoInscripcion, Inscripcion } from '../types/inscripcion'

/** Roles que se inscriben a eventos; organizador y administrador los gestionan. */
const PARTICIPANTES: readonly Rol[] = ['ESTUDIANTE', 'INVITADO', 'DOCENTE']

const ESTADOS: Record<
  Exclude<EstadoInscripcion, 'CANCELADO'>,
  { etiqueta: string; detalle: string }
> = {
  INSCRITO: { etiqueta: 'Inscrito', detalle: 'Tienes un lugar en este evento.' },
  EN_LISTA_ESPERA: {
    etiqueta: 'En lista de espera',
    detalle: 'El cupo está lleno. Si se libera un lugar, pasarás a inscrito.',
  },
  PENDIENTE: {
    etiqueta: 'Pendiente de autorización',
    detalle: 'Un organizador debe autorizar tu solicitud.',
  },
  RECHAZADO: {
    etiqueta: 'Solicitud rechazada',
    detalle: 'El organizador no autorizó tu solicitud.',
  },
}

const CONFIRMACIONES: Partial<Record<EstadoInscripcion, (titulo: string) => string>> = {
  INSCRITO: (titulo) => `Quedaste inscrito en ${titulo}`,
  EN_LISTA_ESPERA: () => 'El cupo está lleno: quedaste en lista de espera',
  PENDIENTE: () => 'Tu solicitud quedó pendiente de autorización',
}

interface InscripcionEventoProps {
  eventoId: number
  titulo: string
  /** El evento acepta inscripciones (no esta cerrado ni ya paso). */
  abierta: boolean
}

/**
 * Accion de inscripcion del detalle de un evento. Sin sesion manda al login y regresa al evento; con
 * sesion inscribe o muestra el estado y permite cancelar. ms-inscripciones valida cupo, fechas y
 * traslapes: aqui solo se muestra su respuesta.
 */
export function InscripcionEvento({ eventoId, titulo, abierta }: InscripcionEventoProps) {
  const sesion = useSesion()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  if (!abierta) {
    return (
      <Aviso
        titulo="Las inscripciones están cerradas"
        detalle="Este evento ya no recibe inscripciones."
      />
    )
  }
  if (!sesion) {
    return (
      <div className="flex flex-col gap-2">
        <Button
          size="lg"
          className="w-full"
          onClick={() => navigate(RUTAS_AUTH.login, { state: { desde: pathname } })}
        >
          Inscribirme
        </Button>
        <p className="text-center text-sm text-muted-foreground">Inicia sesión para inscribirte.</p>
      </div>
    )
  }
  if (!PARTICIPANTES.includes(sesion.rol)) {
    return (
      <Aviso
        titulo="Gestionas este evento"
        detalle="Los organizadores y administradores no se inscriben; revisan a los inscritos desde su panel."
      />
    )
  }
  return <ConSesion usuarioId={sesion.usuarioId} eventoId={eventoId} titulo={titulo} />
}

function ConSesion({
  usuarioId,
  eventoId,
  titulo,
}: {
  usuarioId: number
  eventoId: number
  titulo: string
}) {
  const inscripciones = useMisInscripciones(usuarioId)
  const inscribir = useInscribirse(usuarioId)

  if (inscripciones.isPending) return <Skeleton className="h-10 w-full" />
  const actual = inscripciones.data?.find(
    (i) => i.eventoId === eventoId && i.estado !== 'CANCELADO',
  )
  if (actual) return <EstadoActual inscripcion={actual} usuarioId={usuarioId} titulo={titulo} />

  function inscribirme() {
    inscribir.mutate(eventoId, {
      onSuccess: ({ estado }) =>
        toast.success(CONFIRMACIONES[estado]?.(titulo) ?? 'Inscripción registrada'),
    })
  }

  return (
    <div className="flex flex-col gap-3">
      {inscribir.isError && (
        <Alert variant="destructive">
          <AlertDescription>{leerErrorApi(inscribir.error).mensaje}</AlertDescription>
        </Alert>
      )}
      <Button size="lg" className="w-full" disabled={inscribir.isPending} onClick={inscribirme}>
        {inscribir.isPending && <Spinner data-icon="inline-start" />}
        Inscribirme
      </Button>
    </div>
  )
}

function EstadoActual({
  inscripcion,
  usuarioId,
  titulo,
}: {
  inscripcion: Inscripcion
  usuarioId: number
  titulo: string
}) {
  const cancelar = useCancelarInscripcion(usuarioId)
  const estado = ESTADOS[inscripcion.estado as keyof typeof ESTADOS]
  const cancelable = inscripcion.estado !== 'RECHAZADO'

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Badge
          variant={inscripcion.estado === 'INSCRITO' ? 'default' : 'secondary'}
          className="w-fit"
        >
          {estado.etiqueta}
        </Badge>
        <p className="text-sm text-muted-foreground">{estado.detalle}</p>
      </div>
      {cancelar.isError && (
        <Alert variant="destructive">
          <AlertDescription>{leerErrorApi(cancelar.error).mensaje}</AlertDescription>
        </Alert>
      )}
      {cancelable && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" className="w-full" disabled={cancelar.isPending}>
              {cancelar.isPending && <Spinner data-icon="inline-start" />}
              Cancelar inscripción
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Cancelar tu inscripción?</AlertDialogTitle>
              <AlertDialogDescription>
                Liberarás tu lugar en {titulo}. Si vuelves a inscribirte y el cupo está lleno,
                quedarás en lista de espera.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Conservar</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                onClick={() =>
                  cancelar.mutate(inscripcion.id, {
                    onSuccess: () => toast.success(`Cancelaste tu inscripción a ${titulo}`),
                  })
                }
              >
                Sí, cancelar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  )
}

function Aviso({ titulo, detalle }: { titulo: string; detalle: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-dashed p-3 text-sm">
      <p className="font-medium">{titulo}</p>
      <p className="text-muted-foreground">{detalle}</p>
    </div>
  )
}
