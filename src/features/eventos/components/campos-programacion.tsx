import type { Control, FieldValues, Path } from 'react-hook-form'
import { CampoTexto } from '@/shared/components/campo-texto'
import { Field } from '@/shared/ui/field'

const par = 'grid gap-4 sm:grid-cols-2'

/** Fecha (o rango) y horario de una programacion. */
export function CamposHorario<T extends FieldValues>({
  control,
}: {
  control: Control<T, unknown, FieldValues>
}) {
  const nombre = (n: string) => n as Path<T>
  return (
    <>
      <Field className={par}>
        <CampoTexto control={control} name={nombre('fechaInicio')} etiqueta="Fecha" type="date" />
        <CampoTexto
          control={control}
          name={nombre('fechaFin')}
          etiqueta="Hasta (opcional)"
          type="date"
          opcional
        />
      </Field>
      <Field className={par}>
        <CampoTexto control={control} name={nombre('horaInicio')} etiqueta="Inicio" type="time" />
        <CampoTexto control={control} name={nombre('horaFin')} etiqueta="Fin" type="time" />
      </Field>
    </>
  )
}

/** ms-espacios aun no esta en el gateway: el lugar se captura por su id. */
export function CampoEspacio<T extends FieldValues>({
  control,
}: {
  control: Control<T, unknown, FieldValues>
}) {
  return (
    <CampoTexto
      control={control}
      name={'espacioId' as Path<T>}
      etiqueta="Id del lugar"
      inputMode="numeric"
      ayuda="El catálogo de lugares aún no está disponible."
    />
  )
}
