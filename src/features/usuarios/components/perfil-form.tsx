import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { EtiquetaCampo } from '@/shared/components/etiqueta-campo'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { marcarErroresDeCampo } from '@/shared/lib/formularios'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Field, FieldDescription, FieldError, FieldGroup } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { useActualizarPerfil } from '../queries/usePerfil'
import { perfilSchema, type PerfilForm as PerfilValores } from '../schemas/perfilSchema'
import type { Usuario } from '../types/usuario'

const CAMPOS = ['nombre', 'apellidos', 'telefono'] as const

interface CampoConfig {
  name: keyof PerfilValores
  etiqueta: string
  type?: string
  autoComplete: string
  descripcion?: string
  opcional?: boolean
}

interface PerfilFormProps {
  /** `id` del formulario, para que el boton de guardar del pie del modal lo envie. */
  id: string
  usuario: Usuario
  alGuardar: () => void
}

/**
 * Datos personales que el propio usuario puede editar (PATCH /usuarios/me). Los botones viven en
 * el pie del modal; este componente solo tiene los campos y avisa cuando se guardo.
 */
export function PerfilForm({ id, usuario, alGuardar }: PerfilFormProps) {
  const actualizar = useActualizarPerfil()
  const form = useForm<PerfilValores>({
    resolver: zodResolver(perfilSchema),
    defaultValues: {
      nombre: usuario.nombre,
      apellidos: usuario.apellidos,
      telefono: usuario.telefono ?? '',
    },
  })
  const error = actualizar.error && leerErrorApi(actualizar.error)
  const errorGeneral = error && Object.keys(error.campos).length === 0 ? error.mensaje : null

  function onSubmit(datos: PerfilValores) {
    actualizar.mutate(datos, {
      onSuccess: alGuardar,
      onError: (e) => marcarErroresDeCampo(leerErrorApi(e).campos, form.setError, CAMPOS),
    })
  }

  const campo = ({
    name,
    etiqueta,
    type = 'text',
    autoComplete,
    descripcion,
    opcional = false,
  }: CampoConfig) => (
    <Controller
      name={name}
      control={form.control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <EtiquetaCampo htmlFor={field.name} obligatorio={!opcional}>
            {etiqueta}
          </EtiquetaCampo>
          <Input
            {...field}
            id={field.name}
            type={type}
            autoComplete={autoComplete}
            required={!opcional}
            aria-invalid={fieldState.invalid}
          />
          {descripcion && <FieldDescription>{descripcion}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )

  return (
    <form id={id} noValidate onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup className="gap-4">
        {errorGeneral && (
          <Alert variant="destructive">
            <AlertDescription>{errorGeneral}</AlertDescription>
          </Alert>
        )}
        <Field className="grid gap-4 sm:grid-cols-2">
          {campo({ name: 'nombre', etiqueta: 'Nombre', autoComplete: 'given-name' })}
          {campo({ name: 'apellidos', etiqueta: 'Apellidos', autoComplete: 'family-name' })}
        </Field>
        {campo({
          name: 'telefono',
          etiqueta: 'Teléfono (opcional)',
          type: 'tel',
          autoComplete: 'tel-national',
          descripcion: '10 dígitos.',
          opcional: true,
        })}
      </FieldGroup>
    </form>
  )
}
