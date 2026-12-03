import { useState, type FormEvent } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import { CalendarSearch, Pencil, X } from 'lucide-react'
import { ConsultaPorId } from '../../components/ConsultaPorId'
import { Campo } from '../../components/Campo'
import { BarraFiltros, Bloque, EncabezadoPagina, Falta } from '../../components/Diseno'
import { EstadoCarga, EstadoError, EstadoVacio } from '../../components/Estados'
import { botonSecundario } from '../../components/estilos'
import { hora, rangoFechas } from '../../components/formato'
import { leerId } from '../../components/leerId'
import { Tabla } from '../../components/Tabla'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  agendaDeEvento,
  buscarAgenda,
  consultarDisponibilidad,
  eliminarAgenda,
  type Agenda,
  type Disponibilidad,
  type Programacion,
} from './api'
import { CamposPrograma, ReprogramarDialog } from './ReprogramarDialog'
import { aPayload, programacionValida, VACIO_PROGRAMACION } from './programacion'
import { ReservaForm } from './ReservaForm'
import { TituloForm } from './TituloForm'
import { useMutacionAgenda } from './useMutacionAgenda'

export function AgendaPage() {
  const [params, setParams] = useSearchParams()
  const eventoId = leerId(params.get('evento'))
  const [disponibilidad, setDisponibilidad] = useState(false)

  return (
    <>
      <EncabezadoPagina
        titulo="Agenda"
        descripcion="Programaciones de espacios. Abre una para ver todos sus datos y cambiarla."
      >
        <Button variant="outline" onClick={() => setDisponibilidad(true)}>
          <CalendarSearch />
          Consultar disponibilidad
        </Button>
        <Button
          onClick={() =>
            document.getElementById('nueva-reserva')?.scrollIntoView({ behavior: 'smooth' })
          }
        >
          Nueva reserva
        </Button>
      </EncabezadoPagina>

      <Bloque>
        <ConsultaPorId
          etiqueta="Ver agenda del evento (id)"
          valor={eventoId}
          onConsultar={(id) => setParams({ evento: String(id) })}
        />
      </Bloque>

      <FiltrosAgenda />

      {eventoId ? <AgendaDeEvento key={eventoId} eventoId={eventoId} /> : <ListaProgramaciones />}

      <div id="nueva-reserva">
        <Bloque>
          <ReservaForm key={`reserva-${eventoId}`} eventoId={eventoId} />
        </Bloque>
      </div>

      <section aria-label="Agenda de una persona" className="rounded-xl border bg-card p-6">
        <h2 className="text-base font-semibold">Agenda de una persona</h2>
        <p className="mb-2 text-sm text-muted-foreground">
          Pendiente: el servicio de Agenda todavía no permite consultar por persona.
        </p>
        <Falta texto="falta agregar agenda por persona" />
      </section>

      <DisponibilidadDialog abierto={disponibilidad} onCerrar={() => setDisponibilidad(false)} />
    </>
  )
}

/** Todas las programaciones activas (GET /api/agenda/buscar sin filtros), con acceso al detalle. */
function ListaProgramaciones() {
  const consulta = useQuery({
    queryKey: ['agenda', 'buscar', 'todas'],
    queryFn: () => buscarAgenda({}),
  })

  if (consulta.isPending) return <EstadoCarga />
  if (consulta.isError) return <EstadoError error={consulta.error} />
  const activas = consulta.data.filter((a) => a.estatus !== 0)
  if (activas.length === 0) return <EstadoVacio mensaje="Aún no hay programaciones en la agenda" />

  return (
    <Bloque
      titulo="Todas las programaciones"
      descripcion="Haz clic en Ver para abrir una programación."
    >
      <Tabla
        etiqueta="Todas las programaciones"
        filas={activas}
        clave={(a) => a.idAgenda}
        columnas={[
          { titulo: 'Evento', celda: (a) => a.tituloEvento ?? `#${a.eventoId}` },
          { titulo: 'Espacio', celda: (a) => a.nombreEspacio ?? a.espacioId },
          { titulo: 'Fechas', celda: (a) => rangoFechas(a.fechaInicio, a.fechaFin) },
          { titulo: 'Horario', celda: (a) => `${hora(a.horaInicio)} - ${hora(a.horaFin)}` },
          {
            titulo: 'Detalle',
            celda: (a) => (
              <Link
                to={`/agenda/${a.idAgenda}`}
                className={botonSecundario}
                aria-label={`Ver programación ${a.idAgenda}`}
              >
                Ver
              </Link>
            ),
          },
        ]}
      />
    </Bloque>
  )
}

/** Filtros del listado general (GET /api/agenda/buscar). Los resultados aparecen al filtrar. */
function FiltrosAgenda() {
  const [borrador, setBorrador] = useState({
    evento: '',
    espacioId: '',
    fechaDesde: '',
    fechaHasta: '',
  })
  const [aplicados, setAplicados] = useState(borrador)
  const hayFiltros = Object.values(aplicados).some(Boolean)

  const consulta = useQuery({
    queryKey: ['agenda', 'buscar', aplicados],
    queryFn: () =>
      buscarAgenda({
        evento: aplicados.evento.trim() || undefined,
        espacioId: aplicados.espacioId || undefined,
        fechaDesde: aplicados.fechaDesde || undefined,
        fechaHasta: aplicados.fechaHasta || undefined,
      }),
    enabled: hayFiltros,
  })

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    setAplicados(borrador)
  }

  return (
    <>
      <BarraFiltros>
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={enviar}
          aria-label="Filtrar agenda"
        >
          <Campo
            etiqueta="Evento"
            value={borrador.evento}
            onChange={(e) => setBorrador({ ...borrador, evento: e.target.value })}
            placeholder="Nombre del evento"
          />
          <div className="grid gap-1.5">
            <Campo
              etiqueta="Espacio (id)"
              type="number"
              min="1"
              value={borrador.espacioId}
              onChange={(e) => setBorrador({ ...borrador, espacioId: e.target.value })}
            />
            <Falta texto="falta agregar espacios" />
          </div>
          <Campo
            etiqueta="Desde"
            type="date"
            value={borrador.fechaDesde}
            onChange={(e) => setBorrador({ ...borrador, fechaDesde: e.target.value })}
          />
          <Campo
            etiqueta="Hasta"
            type="date"
            value={borrador.fechaHasta}
            onChange={(e) => setBorrador({ ...borrador, fechaHasta: e.target.value })}
          />
          <Button type="submit" variant="secondary">
            Filtrar
          </Button>
          {hayFiltros && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                const vacio = { evento: '', espacioId: '', fechaDesde: '', fechaHasta: '' }
                setBorrador(vacio)
                setAplicados(vacio)
              }}
            >
              <X />
              Limpiar
            </Button>
          )}
        </form>
      </BarraFiltros>

      {hayFiltros && (
        <Bloque titulo="Resultados" descripcion="Reservas activas que coinciden con los filtros.">
          {consulta.isPending ? (
            <EstadoCarga />
          ) : consulta.isError ? (
            <EstadoError error={consulta.error} />
          ) : (
            <Tabla
              etiqueta="Resultados de la agenda"
              filas={consulta.data.filter((a) => a.estatus !== 0)}
              clave={(a) => a.idAgenda}
              columnas={[
                {
                  titulo: 'Evento',
                  celda: (a) => <span className="font-medium">{a.tituloEvento}</span>,
                },
                { titulo: 'Espacio', celda: (a) => a.nombreEspacio ?? a.espacioId },
                { titulo: 'Fechas', celda: (a) => rangoFechas(a.fechaInicio, a.fechaFin) },
                { titulo: 'Horario', celda: (a) => `${hora(a.horaInicio)} - ${hora(a.horaFin)}` },
              ]}
            />
          )}
        </Bloque>
      )}
    </>
  )
}

function AgendaDeEvento({ eventoId }: { eventoId: number }) {
  const consulta = useQuery({
    queryKey: ['agenda', 'evento', eventoId],
    queryFn: () => agendaDeEvento(eventoId),
  })
  const eliminar = useMutacionAgenda(eliminarAgenda)
  const [reprogramar, setReprogramar] = useState<Agenda | null>(null)

  if (consulta.isPending) return <EstadoCarga />
  if (consulta.isError) return <EstadoError error={consulta.error} />
  if (consulta.data.length === 0) return <EstadoVacio mensaje="El evento no tiene agenda" />

  return (
    <>
      {eliminar.isError && <EstadoError error={eliminar.error} />}
      <Tabla
        etiqueta="Agenda del evento"
        filas={consulta.data}
        clave={(a) => a.idAgenda}
        columnas={[
          { titulo: 'Evento', celda: (a) => a.tituloEvento ?? '—' },
          { titulo: 'Espacio', celda: (a) => a.nombreEspacio ?? a.espacioId },
          { titulo: 'Fechas', celda: (a) => rangoFechas(a.fechaInicio, a.fechaFin) },
          { titulo: 'Horario', celda: (a) => `${hora(a.horaInicio)} - ${hora(a.horaFin)}` },
          {
            titulo: 'Acciones',
            celda: (a) => (
              <div className="flex items-center gap-1">
                <Link
                  to={`/agenda/${a.idAgenda}`}
                  className={botonSecundario}
                  aria-label={`Ver reserva ${a.idAgenda}`}
                >
                  Ver
                </Link>
                <button
                  type="button"
                  className={botonSecundario}
                  aria-label={`Eliminar reserva ${a.idAgenda}`}
                  disabled={eliminar.isPending}
                  onClick={() => {
                    // Se conserva el confirm nativo: es el comportamiento que prueban los tests.
                    if (window.confirm('¿Eliminar esta reserva y liberar el espacio?')) {
                      eliminar.mutate(a.idAgenda)
                    }
                  }}
                >
                  Eliminar
                </button>
                <Button variant="ghost" size="sm" onClick={() => setReprogramar(a)}>
                  <Pencil />
                  Reprogramar
                </Button>
              </div>
            ),
          },
        ]}
      />
      <TituloForm eventoId={eventoId} />
      <ReprogramarDialog agenda={reprogramar} onCerrar={() => setReprogramar(null)} />
    </>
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
      <DialogContent className="sm:max-w-xl">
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
            prefijo="Consulta"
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
                  #{c.eventoId} {c.tituloEvento} · {c.fechaInicio} {hora(c.horaInicio)}–
                  {hora(c.horaFin)}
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
