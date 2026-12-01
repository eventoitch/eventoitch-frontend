import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { Campo } from '../../components/Campo'
import { EstadoError } from '../../components/Estados'
import { boton } from '../../components/estilos'
import { CamposProgramacion } from '../eventos/CamposProgramacion'
import { PROGRAMACION_VACIA } from '../eventos/valoresIniciales'
import { reservar } from './api'
import { reservaSchema, type Reserva } from './schema'
import { useMutacionAgenda } from './useMutacionAgenda'

export function ReservaForm({ eventoId }: { eventoId?: number }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.input<typeof reservaSchema>, unknown, Reserva>({
    resolver: zodResolver(reservaSchema),
    defaultValues: {
      ...PROGRAMACION_VACIA,
      eventoId: String(eventoId ?? ''),
      tituloEvento: '',
    },
  })
  const crear = useMutacionAgenda(reservar)

  return (
    <form
      noValidate
      aria-label="Reservar espacio"
      className="space-y-3"
      onSubmit={handleSubmit((d) => crear.mutate(d, { onSuccess: () => reset() }))}
    >
      <h2 className="text-lg font-semibold">Reservar espacio</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo
          etiqueta="Id del evento"
          inputMode="numeric"
          error={errors.eventoId?.message}
          {...register('eventoId')}
        />
        <Campo
          etiqueta="Título del evento (opcional)"
          error={errors.tituloEvento?.message}
          {...register('tituloEvento')}
        />
      </div>
      <CamposProgramacion register={register} errores={errors} />
      {crear.isError && <EstadoError error={crear.error} />}
      {crear.isSuccess && <p role="status">Espacio reservado</p>}
      <button type="submit" className={boton} disabled={crear.isPending}>
        Reservar
      </button>
    </form>
  )
}
