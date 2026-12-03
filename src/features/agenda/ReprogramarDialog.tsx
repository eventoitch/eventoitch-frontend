import { useState, type FormEvent } from 'react'
import { Campo } from '../../components/Campo'
import { EstadoError } from '../../components/Estados'
import { hora } from '../../components/formato'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { reprogramarAgenda, type Agenda, type Programacion } from './api'
import { aPayload, programacionValida, type FormularioProgramacion } from './programacion'
import { useMutacionAgenda } from './useMutacionAgenda'

/** Campos compartidos por reprogramar y consultar disponibilidad. */
export function CamposPrograma({
  valor,
  onChange,
  prefijo,
}: {
  valor: FormularioProgramacion
  onChange: (v: FormularioProgramacion) => void
  prefijo: string
}) {
  const set = (k: keyof FormularioProgramacion) => (e: { target: { value: string } }) =>
    onChange({ ...valor, [k]: e.target.value })
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Campo
        etiqueta={`${prefijo} espacio (id)`}
        type="number"
        min="1"
        value={valor.espacioId}
        onChange={set('espacioId')}
      />
      <Campo
        etiqueta={`${prefijo} fecha de inicio`}
        type="date"
        value={valor.fechaInicio}
        onChange={set('fechaInicio')}
      />
      <Campo
        etiqueta={`${prefijo} fecha final (opcional)`}
        type="date"
        value={valor.fechaFin}
        onChange={set('fechaFin')}
      />
      <Campo
        etiqueta={`${prefijo} hora de inicio`}
        type="time"
        value={valor.horaInicio}
        onChange={set('horaInicio')}
      />
      <Campo
        etiqueta={`${prefijo} hora final`}
        type="time"
        value={valor.horaFin}
        onChange={set('horaFin')}
      />
    </div>
  )
}

/** PUT /api/agenda/{id}: cambia espacio, fechas u horario de una programacion. */
export function ReprogramarDialog({
  agenda,
  onCerrar,
  onGuardado,
}: {
  agenda: Agenda | null
  onCerrar: () => void
  onGuardado?: () => void
}) {
  // Al abrirse por estado no pasa por onOpenChange: el formulario se arma con la programacion
  // en su propio componente, que se reinicia con la key de cada programacion.
  return (
    <Dialog open={!!agenda} onOpenChange={(o) => !o && onCerrar()}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Reprogramar reserva</DialogTitle>
          <DialogDescription>{agenda?.tituloEvento}</DialogDescription>
        </DialogHeader>
        {agenda && (
          <FormularioReprogramar
            key={agenda.idAgenda}
            agenda={agenda}
            onCerrar={onCerrar}
            onGuardado={onGuardado}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function FormularioReprogramar({
  agenda,
  onCerrar,
  onGuardado,
}: {
  agenda: Agenda
  onCerrar: () => void
  onGuardado?: () => void
}) {
  const [f, setF] = useState<FormularioProgramacion>({
    espacioId: String(agenda.espacioId),
    fechaInicio: agenda.fechaInicio,
    fechaFin: agenda.fechaFin ?? '',
    horaInicio: hora(agenda.horaInicio),
    horaFin: hora(agenda.horaFin),
  })
  const [error, setError] = useState<unknown>(null)
  const guardar = useMutacionAgenda((datos: Programacion) =>
    reprogramarAgenda(agenda.idAgenda, datos),
  )

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    guardar.mutate(aPayload(f), {
      onSuccess: () => {
        onGuardado?.()
        onCerrar()
      },
      onError: (err) => setError(err),
    })
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4" aria-label="Reprogramar reserva">
      <CamposPrograma valor={f} onChange={setF} prefijo="Nuevo" />
      {error ? <EstadoError error={error} /> : null}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCerrar}>
          Cancelar
        </Button>
        <Button type="submit" disabled={!programacionValida(f) || guardar.isPending}>
          {guardar.isPending ? 'Guardando...' : 'Guardar cambios'}
        </Button>
      </div>
    </form>
  )
}
