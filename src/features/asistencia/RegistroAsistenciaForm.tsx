import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm, useWatch } from 'react-hook-form'
import type { z } from 'zod'
import { Campo, CampoSeleccion } from '../../components/Campo'
import { EstadoError } from '../../components/Estados'
import { fechaLegible } from '../../components/formato'
import { Button } from '@/components/ui/button'
import { useListaEventos } from '../eventos/useListaEventos'
import { registrarAsistencia } from './api'
import { registroAsistenciaSchema, type RegistroAsistencia } from './schema'

type Identificar = 'estudiante' | 'inscripcion'

/** La fecha no se pide: el servidor solo acepta el dia en curso. */
export function RegistroAsistenciaForm({ eventoId }: { eventoId?: number }) {
  const queryClient = useQueryClient()
  const eventos = useListaEventos()
  const [identificar, setIdentificar] = useState<Identificar>('estudiante')
  const {
    register,
    control,
    handleSubmit,
    reset,
    resetField,
    clearErrors,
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

  // Al cambiar de forma se borra la otra, para no enviar un id que ya no se ve.
  const cambiarForma = (forma: Identificar) => {
    setIdentificar(forma)
    resetField('inscripcionId')
    resetField('eventoId')
    resetField('estudianteId')
    clearErrors()
  }

  const faltaIdentificar = errors.inscripcionId?.message

  return (
    <form
      noValidate
      aria-label="Registrar asistencia"
      className="space-y-4"
      onSubmit={handleSubmit((d) => registrar.mutate(d))}
    >
      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">Identificar por</legend>
        <div className="flex flex-wrap gap-4 text-sm">
          {(
            [
              ['estudiante', 'Evento y estudiante'],
              ['inscripcion', 'Número de inscripción'],
            ] as const
          ).map(([valor, texto]) => (
            <label key={valor} className="flex items-center gap-2">
              <input
                type="radio"
                name="identificar"
                className="accent-primary"
                checked={identificar === valor}
                onChange={() => cambiarForma(valor)}
              />
              {texto}
            </label>
          ))}
        </div>
      </fieldset>

      {identificar === 'inscripcion' ? (
        <Campo
          etiqueta="Id de inscripción"
          inputMode="numeric"
          error={faltaIdentificar}
          {...register('inscripcionId')}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {eventos.isSuccess ? (
            <CampoSeleccion
              etiqueta="Evento"
              error={errors.eventoId?.message}
              {...register('eventoId')}
            >
              <option value="">Elige un evento</option>
              {eventos.data.map((e) => (
                <option key={e.idEvento} value={e.idEvento}>
                  {e.titulo}
                </option>
              ))}
            </CampoSeleccion>
          ) : (
            <Campo
              etiqueta="Id del evento"
              inputMode="numeric"
              error={errors.eventoId?.message}
              {...register('eventoId')}
            />
          )}
          <Campo
            etiqueta="Id del estudiante"
            inputMode="numeric"
            error={errors.estudianteId?.message}
            {...register('estudianteId')}
          />
          {faltaIdentificar && (
            <p className="text-sm text-destructive sm:col-span-2">
              Elige el evento y escribe el estudiante
            </p>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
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
      </div>

      {registrar.isError && <EstadoError error={registrar.error} />}
      {registrar.isSuccess && (
        <p role="status" className="text-sm font-medium text-green-700 dark:text-green-400">
          Asistencia registrada para el {fechaLegible(registrar.data.fecha)}
        </p>
      )}
      <div className="flex justify-end">
        <Button type="submit" disabled={registrar.isPending}>
          {registrar.isPending ? 'Registrando…' : 'Registrar'}
        </Button>
      </div>
    </form>
  )
}
