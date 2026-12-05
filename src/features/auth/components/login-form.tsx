import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { cn } from 'cn'

import { leerErrorApi } from '@/shared/lib/errorApi'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Card, CardContent } from '@/shared/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { Spinner } from '@/shared/ui/spinner'
import { useIniciarSesion } from '../queries/useSesionMutations'
import { RUTAS_AUTH } from '../rutas'
import { loginSchema, type LoginForm as LoginValores } from '../schemas/loginSchema'

interface LoginFormProps extends React.ComponentProps<'div'> {
  /** La sesion anterior vencio: se avisa antes de pedir credenciales de nuevo. */
  sesionExpirada?: boolean
}

/**
 * Bloque login-04 de shadcn conectado a ms-autenticacion. Al abrirse la sesion, la pagina
 * redirige porque el token cambia; este formulario solo envia y muestra errores.
 */
export function LoginForm({ className, sesionExpirada, ...props }: LoginFormProps) {
  const iniciarSesion = useIniciarSesion()
  const form = useForm<LoginValores>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  })
  const error = iniciarSesion.error && leerErrorApi(iniciarSesion.error)

  function onSubmit(data: LoginValores) {
    iniciarSesion.mutate(data)
  }

  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form className="p-6 md:p-8" noValidate onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold">Bienvenido</h1>
                <p className="text-balance text-muted-foreground">
                  Inicia sesión en tu cuenta de EventoITCH
                </p>
              </div>
              {error ? (
                <Alert variant="destructive">
                  <AlertDescription>{error.mensaje}</AlertDescription>
                </Alert>
              ) : (
                sesionExpirada && (
                  <Alert>
                    <AlertDescription>Tu sesión terminó. Inicia sesión de nuevo.</AlertDescription>
                  </Alert>
                )
              )}
              <Controller
                name="username"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Correo</FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      type="email"
                      placeholder="m@example.com"
                      autoComplete="email"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
              <Controller
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Contraseña</FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      type="password"
                      autoComplete="current-password"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
              <Field>
                <Button type="submit" disabled={iniciarSesion.isPending}>
                  {iniciarSesion.isPending && <Spinner data-icon="inline-start" />}
                  Iniciar sesión
                </Button>
              </Field>
              <FieldDescription className="text-center">
                ¿No tienes cuenta? <Link to={RUTAS_AUTH.registro}>Regístrate</Link>
              </FieldDescription>
            </FieldGroup>
          </form>
          <div className="relative hidden bg-muted md:block">
            <img
              src="/placeholder.svg"
              alt=""
              className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
