import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { EstadoError } from '../../components/Estados'
import { boton } from '../../components/estilos'
import { agregarProgramacion } from './api'
import { CamposProgramacion } from './CamposProgramacion'
import { programacionSchema, type Programacion } from './schema'
import { useMutacionEvento } from './useMutacionEvento'
import { PROGRAMACION_VACIA } from './valoresIniciales'

export function ProgramacionForm({ idEvento }: { idEvento: number }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.input<typeof programacionSchema>, unknown, Programacion>({
    resolver: zodResolver(programacionSchema),
    defaultValues: PROGRAMACION_VACIA,
  })
  const agregar = useMutacionEvento((datos: Programacion) => agregarProgramacion(idEvento, datos))

  return (
    <form
      noValidate
      aria-label="Agregar programación"
      className="space-y-3"
      onSubmit={handleSubmit((d) => agregar.mutate(d, { onSuccess: () => reset() }))}
    >
      <h2 className="text-lg font-semibold">Agregar programación</h2>
      <CamposProgramacion register={register} errores={errors} />
      {agregar.isError && <EstadoError error={agregar.error} />}
      <button type="submit" className={boton} disabled={agregar.isPending}>
        Agregar programación
      </button>
    </form>
  )
}
