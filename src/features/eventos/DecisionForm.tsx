import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import type { z } from 'zod'
import { Campo, CampoSeleccion } from '../../components/Campo'
import { EstadoError } from '../../components/Estados'
import { boton } from '../../components/estilos'
import { hora, rangoFechas } from '../../components/formato'
import { decidirEvento, type Evento } from './api'
import { ACCIONES, decisionSchema, type Decision } from './schema'
import { useMutacionEvento } from './useMutacionEvento'

export function DecisionForm({ evento }: { evento: Evento }) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<z.input<typeof decisionSchema>, unknown, Decision>({
    resolver: zodResolver(decisionSchema),
    defaultValues: {
      accion: 'MANTENER',
      agendaId: '',
      nuevoEspacioId: '',
      nuevaFechaInicio: '',
      nuevaFechaFin: '',
      nuevaHoraInicio: '',
      nuevaHoraFin: '',
      motivo: '',
    },
  })
  const accion = useWatch({ control, name: 'accion' })
  const decidir = useMutacionEvento((datos: Decision) => decidirEvento(evento.idEvento, datos))

  return (
    <form
      noValidate
      aria-label="Decisión del organizador"
      className="space-y-3"
      onSubmit={handleSubmit((d) => decidir.mutate(d))}
    >
      <h2 className="text-lg font-semibold">Decisión del organizador</h2>
      <CampoSeleccion etiqueta="Acción" {...register('accion')}>
        {ACCIONES.map((a) => (
          <option key={a}>{a}</option>
        ))}
      </CampoSeleccion>
      {accion !== 'MANTENER' && (
        <CampoSeleccion etiqueta="Programación afectada" {...register('agendaId')}>
          <option value="">
            {accion === 'CANCELAR' ? 'Todo el evento' : 'La única del evento'}
          </option>
          {evento.agendas?.map((a) => (
            <option key={a.idAgenda} value={a.idAgenda}>
              {rangoFechas(a.fechaInicio, a.fechaFin)} {hora(a.horaInicio)}
            </option>
          ))}
        </CampoSeleccion>
      )}
      {accion === 'CAMBIAR_UBICACION' && (
        <Campo
          etiqueta="Id del nuevo espacio"
          inputMode="numeric"
          error={errors.nuevoEspacioId?.message}
          {...register('nuevoEspacioId')}
        />
      )}
      {accion === 'REPROGRAMAR' && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo
            etiqueta="Nueva fecha de inicio"
            type="date"
            error={errors.nuevaFechaInicio?.message}
            {...register('nuevaFechaInicio')}
          />
          <Campo
            etiqueta="Nueva fecha final (opcional)"
            type="date"
            error={errors.nuevaFechaFin?.message}
            {...register('nuevaFechaFin')}
          />
          <Campo
            etiqueta="Nueva hora de inicio"
            type="time"
            error={errors.nuevaHoraInicio?.message}
            {...register('nuevaHoraInicio')}
          />
          <Campo
            etiqueta="Nueva hora final"
            type="time"
            error={errors.nuevaHoraFin?.message}
            {...register('nuevaHoraFin')}
          />
        </div>
      )}
      <Campo etiqueta="Motivo (opcional)" {...register('motivo')} />
      {decidir.isError && <EstadoError error={decidir.error} />}
      {decidir.isSuccess && <p role="status">Decisión registrada</p>}
      <button type="submit" className={boton} disabled={decidir.isPending}>
        Registrar decisión
      </button>
    </form>
  )
}
