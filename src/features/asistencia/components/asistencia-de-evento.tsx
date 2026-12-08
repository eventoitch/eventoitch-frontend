import { EsqueletoTabla } from '@/shared/components/esqueletos'
import { useState } from 'react'
import { toast } from 'sonner'
import { useSesion } from '@/features/auth'
import { fechaCompleta, hoyLocal, proximaDe, useEventos, type Evento } from '@/features/eventos'
import { NombreEstudiante } from '@/features/usuarios'
import { ConfirmarDialog, type Confirmacion } from '@/shared/components/confirmar-dialog'
import { EstadoError } from '@/shared/components/estado-error'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { EstadoBadge } from '@/shared/components/estado-badge'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import {
  useCorregir,
  useEliminarRegistro,
  useInscritos,
  useRegistros,
} from '../queries/useAsistencia'
import type { Registro } from '../types/asistencia'
import { BarraAvance } from './avance'

/** Lista de eventos a un lado y, del elegido, el avance de sus inscritos y sus registros. */
export function AsistenciaDeEvento() {
  const eventos = useEventos()
  const [elegido, setElegido] = useState(0)
  const [busqueda, setBusqueda] = useState('')

  if (eventos.isError) {
    return <EstadoError error={eventos.error} alReintentar={() => eventos.refetch()} />
  }
  if (!eventos.data) return <EsqueletoTabla filas={3} />

  const hoy = hoyLocal()
  // Primero lo que esta por realizarse, por fecha; despues lo que ya paso.
  const orden = (e: Evento) => proximaDe(e, hoy)?.fechaInicio ?? '9999'
  const ordenados = [...eventos.data].sort((a, b) => orden(a).localeCompare(orden(b)))
  const actual = ordenados.find((e) => e.idEvento === elegido) ?? ordenados[0]
  if (!actual) return <p className="text-sm text-muted-foreground">Aún no hay eventos.</p>
  const visibles = ordenados.filter((e) =>
    e.titulo.toLowerCase().includes(busqueda.trim().toLowerCase()),
  )

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <nav aria-label="Eventos" className="flex flex-col gap-2">
        <Input
          type="search"
          aria-label="Buscar evento"
          placeholder="Buscar evento"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <ul className="flex max-h-56 flex-col divide-y overflow-y-auto rounded-xl border lg:max-h-[32rem]">
          {visibles.map((e) => {
            const fecha = (proximaDe(e, hoy) ?? e.agendas?.[0])?.fechaInicio
            return (
              <li key={e.idEvento}>
                <button
                  type="button"
                  aria-current={e.idEvento === actual.idEvento}
                  onClick={() => setElegido(e.idEvento)}
                  className="flex w-full cursor-pointer flex-col gap-0.5 px-3 py-2.5 text-left outline-none hover:bg-muted focus-visible:bg-muted aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground"
                >
                  <span className="text-sm font-medium">{e.titulo}</span>
                  <span className="text-xs opacity-75">
                    {fecha ? fechaCompleta(fecha) : 'Sin fecha'}
                  </span>
                </button>
              </li>
            )
          })}
          {visibles.length === 0 && (
            <li className="p-3 text-sm text-muted-foreground">Sin coincidencias.</li>
          )}
        </ul>
      </nav>
      <section aria-labelledby="evento-elegido" className="flex min-w-0 flex-col gap-4">
        <h2 id="evento-elegido" className="text-lg font-semibold">
          {actual.titulo}
        </h2>
        <div className="grid items-start gap-4 2xl:grid-cols-2">
          <Inscritos key={`i${actual.idEvento}`} eventoId={actual.idEvento} />
          <div className="flex min-w-0 flex-col gap-2">
            <h3 className="font-medium">Registros por día</h3>
            <Registros key={`r${actual.idEvento}`} eventoId={actual.idEvento} />
          </div>
        </div>
      </section>
    </div>
  )
}

function Inscritos({ eventoId }: { eventoId: number }) {
  const inscritos = useInscritos(eventoId)
  if (inscritos.isError) {
    return <EstadoError error={inscritos.error} alReintentar={() => inscritos.refetch()} />
  }
  if (!inscritos.data) return <EsqueletoTabla filas={3} />
  if (inscritos.data.length === 0) {
    return <p className="text-sm text-muted-foreground">Este evento no tiene inscritos.</p>
  }
  const total = inscritos.data.length
  const cumplen = inscritos.data.filter((i) => i.cumple).length
  const promedio = Math.round(inscritos.data.reduce((suma, i) => suma + i.porcentaje, 0) / total)
  return (
    <div className="flex flex-col gap-3">
      <dl className="grid grid-cols-3 divide-x rounded-xl border">
        {[
          ['Inscritos', total],
          ['Ya cumplen', cumplen],
          ['Asistencia promedio', `${promedio}%`],
        ].map(([nombre, valor]) => (
          <div key={nombre} className="flex flex-col-reverse justify-end p-3">
            <dt className="text-xs text-muted-foreground">{nombre}</dt>
            <dd className="text-2xl font-bold tabular-nums">{valor}</dd>
          </div>
        ))}
      </dl>
      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Inscrito</TableHead>
              <TableHead>Avance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {inscritos.data.map((i) => (
              <TableRow key={i.id}>
                <TableCell>
                  <NombreEstudiante id={i.estudianteId} />
                </TableCell>
                <TableCell>
                  <BarraAvance avance={i} nombre={`el estudiante ${i.estudianteId}`} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

/** Corregir y eliminar registros se ofrece solo a organizador y administrador. */
function Registros({ eventoId }: { eventoId: number }) {
  const rol = useSesion()?.rol
  const gestiona = rol === 'ORGANIZADOR' || rol === 'ADMINISTRADOR'
  const registros = useRegistros(eventoId)
  const corregir = useCorregir()
  const eliminar = useEliminarRegistro()
  const [confirmacion, setConfirmacion] = useState<Confirmacion | null>(null)

  if (registros.isError) {
    return <EstadoError error={registros.error} alReintentar={() => registros.refetch()} />
  }
  if (!registros.data) return <EsqueletoTabla filas={3} />
  if (registros.data.length === 0) {
    return <p className="text-sm text-muted-foreground">Aún no hay registros de asistencia.</p>
  }

  const avisos = (exito: string) => ({
    onSuccess: () => toast.success(exito),
    onError: (e: unknown) => toast.error(leerErrorApi(e).mensaje),
  })

  const quitar = (r: Registro) =>
    setConfirmacion({
      titulo: '¿Eliminar este registro?',
      detalle: `Estudiante #${r.estudianteId}, ${fechaCompleta(r.fecha)}.`,
      boton: 'Sí, eliminar',
      destructiva: true,
      alConfirmar: () => eliminar.mutate(r.idAsistencia, avisos('Se eliminó el registro')),
    })

  return (
    <div className="overflow-hidden rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Registro</TableHead>
            <TableHead>Situación</TableHead>
            {gestiona && <TableHead className="text-right">Acciones</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {registros.data.map((r) => {
            const asistio = r.asistio !== false
            return (
              <TableRow key={r.idAsistencia}>
                <TableCell className="whitespace-normal">
                  <NombreEstudiante id={r.estudianteId} />
                  <span className="block text-xs text-muted-foreground">
                    {fechaCompleta(r.fecha)}
                    {r.metodoValidacion && ` · ${r.metodoValidacion === 'QR' ? 'QR' : 'Manual'}`}
                  </span>
                </TableCell>
                <TableCell>
                  <EstadoBadge tono={asistio ? 'bien' : 'riesgo'}>
                    {asistio ? 'Presente' : 'Falta'}
                  </EstadoBadge>
                </TableCell>
                {gestiona && (
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        corregir.mutate(
                          { id: r.idAsistencia, asistio: !asistio },
                          avisos('Se corrigió el registro'),
                        )
                      }
                    >
                      Marcar {asistio ? 'falta' : 'presente'}
                    </Button>{' '}
                    <Button variant="ghost" size="sm" onClick={() => quitar(r)}>
                      Eliminar
                    </Button>
                  </TableCell>
                )}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      <ConfirmarDialog confirmacion={confirmacion} alCerrar={() => setConfirmacion(null)} />
    </div>
  )
}
