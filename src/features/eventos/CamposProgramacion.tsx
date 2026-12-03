import type { FieldValues, Path, UseFormRegister } from 'react-hook-form'
import { Campo } from '../../components/Campo'

type Errores = Partial<
  Record<'espacioId' | 'fechaInicio' | 'fechaFin' | 'horaInicio' | 'horaFin', { message?: string }>
>

interface Props<T extends FieldValues> {
  register: UseFormRegister<T>
  prefijo?: string
  errores?: Errores
}

export function CamposProgramacion<T extends FieldValues>({
  register,
  prefijo = '',
  errores,
}: Props<T>) {
  const campo = (nombre: string) => register(`${prefijo}${nombre}` as Path<T>)
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Campo
        etiqueta="Id del espacio"
        inputMode="numeric"
        error={errores?.espacioId?.message}
        {...campo('espacioId')}
      />
      <Campo
        etiqueta="Fecha de inicio"
        type="date"
        error={errores?.fechaInicio?.message}
        {...campo('fechaInicio')}
      />
      <Campo
        etiqueta="Fecha final (opcional)"
        type="date"
        error={errores?.fechaFin?.message}
        {...campo('fechaFin')}
      />
      <Campo
        etiqueta="Hora de inicio"
        type="time"
        error={errores?.horaInicio?.message}
        {...campo('horaInicio')}
      />
      <Campo
        etiqueta="Hora final"
        type="time"
        error={errores?.horaFin?.message}
        {...campo('horaFin')}
      />
    </div>
  )
}
