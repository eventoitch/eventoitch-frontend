import { useState, type FormEvent } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import { CalendarSearch, Eye, Pencil, Plus, Trash2, Type, X } from 'lucide-react'
import { Campo } from '../../components/Campo'
import { Bloque, EncabezadoPagina, Falta } from '../../components/Diseno'
import { EstadoCarga, EstadoError, EstadoVacio } from '../../components/Estados'
import { fechaLegible, horario, rangoLegible } from '../../components/formato'
import { leerId } from '../../components/leerId'
import { Tabla } from '../../components/Tabla'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { SelectorEvento } from '../eventos/SelectorEvento'
import {
  agendaDeEvento,
  buscarAgenda,
  consultarDisponibilidad,
  eliminarAgenda,
  type Agenda,
  type Disponibilidad,
  type Programacion,
} from './api'
import { filtrarAgenda, SIN_FILTROS, type FiltrosAgenda } from './filtros'
import { CamposPrograma, ReprogramarDialog } from './ReprogramarDialog'
import { aPayload, programacionValida, VACIO_PROGRAMACION } from './programacion'
import { ReservaForm } from './ReservaForm'
import { TituloForm } from './TituloForm'
import { useMutacionAgenda } from './useMutacionAgenda'

export function AgendaPage() {
  const [params, setParams] = useSearchParams()
  const eventoId = leerId(params.get('evento'))
  const [filtros, setFiltros] = useState(SIN_FILTROS)
  const [dialogo, setDialogo] = useState<'disponibilidad' | 'reserva' | 'titulo' | null>(null)
  const [reservado, setReservado] = useState(false)
  const cerrar = () => setDialogo(null)
  const hayFiltros = Boolean(eventoId) || Object.values(filtros).some(Boolean)

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div className="-mb-6">
        <EncabezadoPagina titulo="Agenda" descripcion="Qué espacio ocupa cada evento y cuándo.">
          <Button variant="outline" size="lg" onClick={() => setDialogo('disponibilidad')}>
            <CalendarSearch />
            Consultar disponibilidad
          </Button>
          <Button
            size="lg"
            onClick={() => {
              setReservado(false)
              setDialogo('reserva')
            }}
          >
            <Plus />
            Nueva reserva
          </Button>
        </EncabezadoPagina>
      </div>

      {reservado && (
        <p
          role="status"
          className="rounded-lg border border-green-500/40 bg-green-500/5 px-4 py-3 text-sm"
        >
          Espacio reservado
        </p>
      )}

      <Bloque>
        <div role="group" aria-label="Filtrar agenda" className="flex flex-col gap-3">
          <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
            <SelectorEvento
              valor={eventoId}
              onElegir={(id) => setParams(id ? { evento: String(id) } : {})}
              opcionVacia="Todos los eventos"
              etiquetaId="Ver agenda del evento (id)"
            />
            <Campo
              etiqueta="Espacio (id)"
              type="number"
              min="1"
              value={filtros.espacioId}
              onChange={(e) => setFiltros({ ...filtros, espacioId: e.target.value })}
              placeholder="Todos"
            />
            <Campo
              etiqueta="Desde"
              type="date"
              value={filtros.desde}
              onChange={(e) => setFiltros({ ...filtros, desde: e.target.value })}
            />
            <Campo
              etiqueta="Hasta"
              type="date"
              value={filtros.hasta}
              onChange={(e) => setFiltros({ ...filtros, hasta: e.target.value })}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Falta texto="falta agregar espacios" />
            <div className="flex flex-wrap gap-2">
              {eventoId && (
                <Button variant="ghost" onClick={() => setDialogo('titulo')}>
                  <Type />
                  Cambiar título en la agenda
                </Button>
              )}
              {hayFiltros && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setFiltros(SIN_FILTROS)
                    setParams({})
                  }}
                >
                  <X />
                  Limpiar filtros
                </Button>
              )}
            </div>
          </div>
        </div>
      </Bloque>

      <ListaProgramaciones eventoId={eventoId} filtros={filtros} />

      <section aria-label="Agenda de una persona" className="text-xs text-muted-foreground">
        Pendiente: el servicio de Agenda todavía no permite consultar la agenda de una persona.
      </section>

      <DisponibilidadDialog abierto={dialogo === 'disponibilidad'} onCerrar={cerrar} />

      <Dialog open={dialogo === 'reserva'} onOpenChange={(o) => !o && cerrar()}>
        <DialogContent className="max-h-[90vh] gap-5 overflow-y-auto p-5 sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Nueva reserva</DialogTitle>
            <DialogDescription>Aparta un espacio para un evento.</DialogDescription>
          </DialogHeader>
          <ReservaForm
            eventoId={eventoId}
            onReservado={() => {
              setReservado(true)
              cerrar()
            }}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={dialogo === 'titulo'} onOpenChange={(o) => !o && cerrar()}>
        <DialogContent className="gap-5 p-5 sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Cambiar título en la agenda</DialogTitle>
            <DialogDescription>
              Solo cambia la copia que guarda Agenda; el título del evento se edita en Eventos.
            </DialogDescription>
          </DialogHeader>
          {eventoId && <TituloForm eventoId={eventoId} />}
        </DialogContent>
      </Dialog>
    </div>
  )
}

/** Una sola lista: todas las programaciones o las de un evento, acotadas por los filtros. */
function ListaProgramaciones({
  eventoId,
  filtros,
}: {
  eventoId: number | undefined
  filtros: FiltrosAgenda
}) {
  const consulta = useQuery({
    queryKey: eventoId ? ['agenda', 'evento', eventoId] : ['agenda', 'buscar', 'todas'],
    queryFn: () => (eventoId ? agendaDeEvento(eventoId) : buscarAgenda({})),
  })
  const eliminar = useMutacionAgenda(eliminarAgenda)
  const [reprogramar, setReprogramar] = useState<Agenda | null>(null)

  if (consulta.isPending) return <EstadoCarga />
  if (consulta.isError) return <EstadoError error={consulta.error} />
  const activas = consulta.data.filter((a) => a.estatus !== 0)
  if (activas.length === 0) {
    return (
      <EstadoVacio
        mensaje={eventoId ? 'El evento no tiene agenda' : 'Aún no hay programaciones en la agenda'}
      />
    )
  }
  const filas = filtrarAgenda(activas, filtros)
  if (filas.length === 0) {
    return <EstadoVacio mensaje="Ninguna programación coincide con los filtros" />
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        {filas.length === 1 ? '1 programación' : `${filas.length} programaciones`}
      </p>
      {eliminar.isError && <EstadoError error={eliminar.error} />}
      <Tabla
        apilable
        etiqueta="Programaciones"
        filas={filas}
        clave={(a) => a.idAgenda}
        columnas={[
          {
            titulo: 'Evento',
            celda: (a) => <span className="font-medium">{a.tituloEvento ?? `#${a.eventoId}`}</span>,
          },
          { titulo: 'Espacio', celda: (a) => a.nombreEspacio ?? `Espacio ${a.espacioId}` },
          { titulo: 'Fechas', celda: (a) => rangoLegible(a.fechaInicio, a.fechaFin) },
          { titulo: 'Horario', celda: (a) => horario(a.horaInicio, a.horaFin) },
          {
            titulo: 'Acciones',
            celda: (a) => (
              <div className="flex items-center justify-end gap-1 md:justify-start">
                <Link
                  to={`/agenda/${a.idAgenda}`}
                  className={buttonVariants({ variant: 'ghost', size: 'icon' })}
                  aria-label={`Ver programación ${a.idAgenda}`}
                  title="Ver detalle"
                >
                  <Eye />
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Reprogramar programación ${a.idAgenda}`}
                  title="Reprogramar"
                  onClick={() => setReprogramar(a)}
                >
                  <Pencil />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  aria-label={`Eliminar reserva ${a.idAgenda}`}
                  title="Eliminar y liberar el espacio"
                  disabled={eliminar.isPending}
                  onClick={() => {
                    // Se conserva el confirm nativo: es el comportamiento que prueban los tests.
                    if (window.confirm('¿Eliminar esta reserva y liberar el espacio?')) {
                      eliminar.mutate(a.idAgenda)
                    }
                  }}
                >
                  <Trash2 />
                </Button>
              </div>
            ),
          },
        ]}
      />
      <ReprogramarDialog agenda={reprogramar} onCerrar={() => setReprogramar(null)} />
    </div>
  )
}

function DisponibilidadDialog({ abierto, onCerrar }: { abierto: boolean; onCerrar: () => void }) {
  const [f, setF] = useState(VACIO_PROGRAMACION)
  const [res, setRes] = useState<Disponibilidad | null>(null)
  const [error, setError] = useState<unknown>(null)
  const consultar = useMutation({
    mutationFn: (datos: Programacion) => consultarDisponibilidad(datos),
    onSuccess: (r) => setRes(r),
    onError: (err) => setError(err),
  })

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setRes(null)
    consultar.mutate(aPayload(f))
  }

  return (
    <Dialog
      open={abierto}
      onOpenChange={(o) => {
        if (!o) {
          setF(VACIO_PROGRAMACION)
          setRes(null)
          setError(null)
          onCerrar()
        }
      }}
    >
      <DialogContent className="max-h-[90vh] gap-5 overflow-y-auto p-5 sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Consultar disponibilidad</DialogTitle>
          <DialogDescription>
            Revisa si un espacio está libre en una fecha y horario.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={enviar}
          className="flex flex-col gap-4"
          aria-label="Consultar disponibilidad"
        >
          <CamposPrograma
            valor={f}
            onChange={(v) => {
              setF(v)
              setRes(null)
            }}
          />
          {error ? <EstadoError error={error} /> : null}
          {res && (
            <div
              className={`rounded-lg border p-3 text-sm ${res.disponible ? 'border-green-500/40 bg-green-500/5' : 'border-red-500/40 bg-red-500/5'}`}
            >
              <p className="font-medium">
                {res.disponible ? 'Espacio disponible' : 'Espacio ocupado'}
              </p>
              {res.conflictos?.map((c) => (
                <p key={c.idAgenda} className="text-muted-foreground">
                  #{c.eventoId} {c.tituloEvento} · {fechaLegible(c.fechaInicio)} ·{' '}
                  {horario(c.horaInicio, c.horaFin)}
                </p>
              ))}
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onCerrar}>
              Cerrar
            </Button>
            <Button type="submit" disabled={!programacionValida(f) || consultar.isPending}>
              {consultar.isPending ? 'Consultando...' : 'Consultar'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
