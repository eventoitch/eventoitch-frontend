import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm, useWatch } from 'react-hook-form'
import type { z } from 'zod'
import { Campo, CampoSeleccion } from '../../components/Campo'
import { EstadoError } from '../../components/Estados'
import { boton } from '../../components/estilos'
import { registrarAsistencia } from './api'
import { registroAsistenciaSchema, type RegistroAsistencia } from './schema'

export function RegistroAsistenciaForm({ eventoId }: { eventoId?: number }) {
  const queryClient = useQueryClient()
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.input<typeof registroAsistenciaSchema>, unknown, RegistroAsistencia>({
    resolver: zodResolver(registroAsistenciaSchema),
    defaultValues: {
      inscripcionId: '',
      eventoId: String(eventoId ?? ''),
      estudianteId: '',
      metodoValidacion: 'MANUAL',
      codigoHash: '',
      fecha: '',
    },
  })
  const metodo = useWatch({ control, name: 'metodoValidacion' })
  const registrar = useMutation({
    mutationFn: registrarAsistencia,
    onSuccess: () => {
      reset()
      return queryClient.invalidateQueries({ queryKey: ['asistencia'] })
    },
  })

  return (
    <form
      noValidate
      aria-label="Registrar asistencia"
      className="space-y-3"
      onSubmit={handleSubmit((d) => registrar.mutate(d))}
    >
      <h2 className="text-lg font-semibold">Registrar asistencia</h2>
      <p className="text-sm text-muted-foreground">
        Indica la inscripción, o bien el evento y el estudiante. Solo se registra el día en curso.
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        <Campo
          etiqueta="Id de inscripción"
          inputMode="numeric"
          error={errors.inscripcionId?.message}
          {...register('inscripcionId')}
        />
        <Campo
          etiqueta="Id del evento"
          inputMode="numeric"
          error={errors.eventoId?.message}
          {...register('eventoId')}
        />
        <Campo
          etiqueta="Id del estudiante"
          inputMode="numeric"
          error={errors.estudianteId?.message}
          {...register('estudianteId')}
        />
        <CampoSeleccion etiqueta="Método" {...register('metodoValidacion')}>
          <option value="MANUAL">Manual</option>
          <option value="QR">QR</option>
        </CampoSeleccion>
        {metodo === 'QR' && (
          <Campo
            etiqueta="Código del QR"
            error={errors.codigoHash?.message}
            {...register('codigoHash')}
          />
        )}
        <Campo
          etiqueta="Fecha (opcional)"
          type="date"
          error={errors.fecha?.message}
          {...register('fecha')}
        />
      </div>
      {registrar.isError && <EstadoError error={registrar.error} />}
      {registrar.isSuccess && (
        <p role="status">Asistencia registrada para el día {registrar.data.fecha}</p>
      )}
      <button type="submit" className={boton} disabled={registrar.isPending}>
        Registrar
      </button>
    </form>
  )
}
