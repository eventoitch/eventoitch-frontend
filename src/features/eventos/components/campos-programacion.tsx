import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form'
import { opcionesDeEspacio, useEspacios } from '@/features/espacios'
import { CampoTexto } from '@/shared/components/campo-texto'
import { EtiquetaCampo } from '@/shared/components/etiqueta-campo'
import { Field, FieldError } from '@/shared/ui/field'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { SelectorFecha } from './selector-fecha'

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
        <CampoFecha control={control} name={nombre('fechaInicio')} etiqueta="Fecha" />
        <CampoFecha control={control} name={nombre('fechaFin')} etiqueta="Hasta" opcional />
      </Field>
      <Field className={par}>
        <CampoTexto control={control} name={nombre('horaInicio')} etiqueta="Inicio" type="time" />
        <CampoTexto control={control} name={nombre('horaFin')} etiqueta="Fin" type="time" />
      </Field>
    </>
  )
}

/** Date Picker conectado a react-hook-form, con su etiqueta y error. */
function CampoFecha<T extends FieldValues>({
  control,
  name,
  etiqueta,
  opcional = false,
}: {
  control: Control<T, unknown, FieldValues>
  name: Path<T>
  etiqueta: string
  opcional?: boolean
}) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <EtiquetaCampo htmlFor={field.name} obligatorio={!opcional}>
            {opcional ? `${etiqueta} (opcional)` : etiqueta}
          </EtiquetaCampo>
          <SelectorFecha
            id={field.name}
            nombre={etiqueta}
            valor={field.value ?? ''}
            alCambiar={field.onChange}
            invalido={fieldState.invalid}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )
}

/** Lugar por nombre; si ms-espacios no responde, se puede capturar su id. */
export function CampoEspacio<T extends FieldValues>({
  control,
}: {
  control: Control<T, unknown, FieldValues>
}) {
  const espacios = useEspacios()
  const name = 'espacioId' as Path<T>

  if (espacios.isError) {
    return (
      <CampoTexto
        control={control}
        name={name}
        etiqueta="Id del lugar"
        inputMode="numeric"
        ayuda="No se pudo cargar el catálogo de lugares."
      />
    )
  }

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <EtiquetaCampo htmlFor={field.name} obligatorio>
            Lugar
          </EtiquetaCampo>
          <NativeSelect
            {...field}
            id={field.name}
            className="w-full"
            aria-invalid={fieldState.invalid}
          >
            <NativeSelectOption value="">
              {espacios.data ? 'Elige un lugar' : 'Cargando lugares...'}
            </NativeSelectOption>
            {opcionesDeEspacio(espacios.data ?? [])}
          </NativeSelect>
          {fieldState.invalid && <FieldError>Elige un lugar.</FieldError>}
        </Field>
      )}
    />
  )
}
