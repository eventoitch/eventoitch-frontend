import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form'
import { EtiquetaCampo } from '@/shared/components/etiqueta-campo'
import { Field, FieldDescription, FieldError } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'

interface CampoTextoProps<T extends FieldValues> extends Omit<
  React.ComponentProps<typeof Input>,
  'name' | 'form'
> {
  control: Control<T, unknown, FieldValues>
  name: Path<T>
  etiqueta: string
  ayuda?: string
  opcional?: boolean
}

/** Field + Input de shadcn conectados a react-hook-form, con su etiqueta y error. */
export function CampoTexto<T extends FieldValues>({
  control,
  name,
  etiqueta,
  ayuda,
  opcional = false,
  ...props
}: CampoTextoProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <EtiquetaCampo htmlFor={field.name} obligatorio={!opcional}>
            {etiqueta}
          </EtiquetaCampo>
          <Input
            {...props}
            {...field}
            id={field.name}
            required={!opcional}
            aria-invalid={fieldState.invalid}
          />
          {ayuda && <FieldDescription>{ayuda}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )
}
