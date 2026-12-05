import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, type UseFormSetError } from 'react-hook-form'
import { cn } from 'cn'

import { EtiquetaCampo } from '@/shared/components/etiqueta-campo'
import { leerErrorApi } from '@/shared/lib/errorApi'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Card, CardContent } from '@/shared/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Spinner } from '@/shared/ui/spinner'
import { EJEMPLOS, NOTA_OBLIGATORIOS } from '../lib/ejemplos'
import { useCrearCuenta } from '../queries/useSesionMutations'
import { RUTAS_AUTH } from '../rutas'
import { EnlacePanel } from './enlace-panel'
import { registroSchema, type RegistroForm } from '../schemas/registroSchema'

const VALORES_INICIALES: RegistroForm = {
  nombre: '',
  apellidos: '',
  numeroControl: '',
  email: '',
  telefono: '',
  password: '',
  confirmarPassword: '',
}

interface CampoConfig {
  name: keyof RegistroForm
  etiqueta: string
  type?: string
  autoComplete?: string
  descripcion?: string
  placeholder?: string
  opcional?: boolean
}

/**
 * Bloque signup-04 de shadcn conectado al autorregistro de ms-autenticacion. Los errores que el
 * servidor reporta por campo se muestran en ese campo; los demas, en una alerta.
 */
export function SignupForm({ className, ...props }: React.ComponentProps<'div'>) {
  const crearCuenta = useCrearCuenta()
  const form = useForm<RegistroForm>({
    resolver: zodResolver(registroSchema),
    defaultValues: VALORES_INICIALES,
  })
  const error = crearCuenta.error && leerErrorApi(crearCuenta.error)
  const errorGeneral = error && Object.keys(error.campos).length === 0 ? error.mensaje : null

  function onSubmit(data: RegistroForm) {
    crearCuenta.mutate(data, {
      onError: (e) => marcarCampos(leerErrorApi(e).campos, form.setError),
    })
  }

  const campo = ({
    name,
    etiqueta,
    type = 'text',
    autoComplete,
    descripcion,
    placeholder,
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
            placeholder={placeholder}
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
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      <Card className="overflow-hidden p-0 [view-transition-name:panel-auth]">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form className="p-6 md:p-8" noValidate onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold">Crea tu cuenta</h1>
                <p className="text-sm text-balance text-muted-foreground">
                  Regístrate para inscribirte a los eventos
                </p>
              </div>
              <FieldDescription>{NOTA_OBLIGATORIOS}</FieldDescription>
              {errorGeneral && (
                <Alert variant="destructive">
                  <AlertDescription>{errorGeneral}</AlertDescription>
                </Alert>
              )}
              <Field className="grid grid-cols-2 gap-4">
                {campo({
                  name: 'nombre',
                  etiqueta: 'Nombre',
                  autoComplete: 'given-name',
                  placeholder: EJEMPLOS.nombre,
                })}
                {campo({
                  name: 'apellidos',
                  etiqueta: 'Apellidos',
                  autoComplete: 'family-name',
                  placeholder: EJEMPLOS.apellidos,
                })}
              </Field>
              {campo({
                name: 'numeroControl',
                etiqueta: 'Número de control',
                placeholder: EJEMPLOS.numeroControl,
              })}
              {campo({
                name: 'email',
                etiqueta: 'Correo',
                type: 'email',
                autoComplete: 'email',
                placeholder: EJEMPLOS.email,
              })}
              {campo({
                name: 'telefono',
                etiqueta: 'Teléfono (opcional)',
                type: 'tel',
                autoComplete: 'tel-national',
                descripcion: '10 dígitos.',
                placeholder: EJEMPLOS.telefono,
                opcional: true,
              })}
              <Field>
                <Field className="grid grid-cols-2 gap-4">
                  {campo({
                    name: 'password',
                    etiqueta: 'Contraseña',
                    type: 'password',
                    autoComplete: 'new-password',
                  })}
                  {campo({
                    name: 'confirmarPassword',
                    etiqueta: 'Confirmar contraseña',
                    type: 'password',
                    autoComplete: 'new-password',
                  })}
                </Field>
                <FieldDescription>Debe tener al menos 8 caracteres.</FieldDescription>
              </Field>
              <Field>
                <Button type="submit" disabled={crearCuenta.isPending}>
                  {crearCuenta.isPending && <Spinner data-icon="inline-start" />}
                  Crear cuenta
                </Button>
              </Field>
              <FieldDescription className="text-center">
                ¿Ya tienes cuenta?{' '}
                <EnlacePanel to={RUTAS_AUTH.login} direccion="atras">
                  Inicia sesión
                </EnlacePanel>
              </FieldDescription>
            </FieldGroup>
          </form>
          <div className="relative hidden bg-muted md:block">
            <img
              src="/panel-auth.webp"
              alt=""
              className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function marcarCampos(campos: Record<string, string>, setError: UseFormSetError<RegistroForm>) {
  for (const [campo, mensaje] of Object.entries(campos)) {
    if (campo in VALORES_INICIALES) {
      setError(campo as keyof RegistroForm, { message: mensaje })
    }
  }
}
