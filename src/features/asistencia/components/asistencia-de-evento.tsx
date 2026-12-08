import { EsqueletoTabla } from '@/shared/components/esqueletos'
import { useState } from 'react'
import { toast } from 'sonner'
import { useSesion } from '@/features/auth'
import { fechaCompleta, useEventos } from '@/features/eventos'
import { NombreEstudiante } from '@/features/usuarios'
import { ConfirmarDialog, type Confirmacion } from '@/shared/components/confirmar-dialog'
import { EstadoError } from '@/shared/components/estado-error'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { EstadoBadge } from '@/shared/components/estado-badge'
import { Button } from '@/shared/ui/button'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import {
  useCorregir,
  useEliminarRegistro,
  useInscritos,
  useRegistros,
} from '../queries/useAsistencia'
import type { Registro } from '../types/asistencia'
import { BarraAvance } from './avance'

/** Avance de los inscritos de un evento y sus registros. */
export function AsistenciaDeEvento() {
  const eventos = useEventos()
  const [eventoId, setEventoId] = useState(0)

  if (eventos.isError) {
    return <EstadoError error={eventos.error} alReintentar={() => eventos.refetch()} />
  }

  return (
    <div className="flex flex-col gap-4">
      <NativeSelect
        aria-label="Evento"
        className="sm:max-w-sm"
        value={String(eventoId)}
        onChange={(e) => setEventoId(Number(e.target.value))}
      >
        <NativeSelectOption value="0">Elige un evento</NativeSelectOption>
        {eventos.data?.map((e) => (
          <NativeSelectOption key={e.idEvento} value={String(e.idEvento)}>
            {e.titulo}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {eventoId > 0 && (
        <>
          <Inscritos key={`i${eventoId}`} eventoId={eventoId} />
          <Registros key={`r${eventoId}`} eventoId={eventoId} />
        </>
      )}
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
  const cumplen = inscritos.data.filter((i) => i.cumple).length
  return (
    <div className="overflow-hidden rounded-xl border">
      <p className="border-b bg-accent px-3 py-2 font-medium text-accent-foreground">
        {cumplen} de {inscritos.data.length} cumplen la asistencia mínima
      </p>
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
                  <span className="text-xs text-muted-foreground">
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
