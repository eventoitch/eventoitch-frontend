import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Link, useLocation } from 'react-router'
import { tokenStore } from '../../auth/tokenStore'
import { Campo } from '../../components/Campo'
import { EstadoError } from '../../components/Estados'
import { boton } from '../../components/estilos'
import { iniciarSesion } from './api'
import { PantallaSesion } from './PantallaSesion'
import { credencialesSchema, type Credenciales } from './schema'

export function LoginPage() {
  const queryClient = useQueryClient()
  const { state } = useLocation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Credenciales>({
    resolver: zodResolver(credencialesSchema),
    defaultValues: { username: '', password: '' },
  })
  const entrar = useMutation({
    mutationFn: iniciarSesion,
    onSuccess: (sesion) => {
      queryClient.clear()
      tokenStore.set(sesion.accessToken)
    },
  })

  return (
    <PantallaSesion titulo="Iniciar sesión">
      <form noValidate className="space-y-3" onSubmit={handleSubmit((d) => entrar.mutate(d))}>
        <Campo
          etiqueta="Correo"
          type="email"
          autoComplete="username"
          error={errors.username?.message}
          {...register('username')}
        />
        <Campo
          etiqueta="Contraseña"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        {entrar.isError && <EstadoError error={entrar.error} />}
        <button type="submit" className={`${boton} w-full`} disabled={entrar.isPending}>
          {entrar.isPending ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
      <p className="text-sm">
        ¿No tienes cuenta?{' '}
        <Link
          to="/registro"
          state={state}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Regístrate
        </Link>
      </p>
    </PantallaSesion>
  )
}
