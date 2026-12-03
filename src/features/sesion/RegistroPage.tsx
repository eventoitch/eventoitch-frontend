import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Link, useLocation } from 'react-router'
import type { z } from 'zod'
import { tokenStore } from '../../auth/tokenStore'
import { Campo, CampoSeleccion } from '../../components/Campo'
import { EstadoError } from '../../components/Estados'
import { boton } from '../../components/estilos'
import { registrar } from './api'
import { PantallaSesion } from './PantallaSesion'
import { registroSchema, type Registro } from './schema'

export function RegistroPage() {
  const queryClient = useQueryClient()
  const { state } = useLocation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.input<typeof registroSchema>, unknown, Registro>({
    resolver: zodResolver(registroSchema),
    defaultValues: {
      nombre: '',
      apellidos: '',
      numeroControl: '',
      email: '',
      telefono: '',
      tipoUsuario: 'ESTUDIANTE',
      password: '',
    },
  })
  const crear = useMutation({
    mutationFn: registrar,
    onSuccess: (sesion) => {
      queryClient.clear()
      tokenStore.set(sesion.accessToken)
    },
  })

  return (
    <PantallaSesion titulo="Crear cuenta">
      <form noValidate className="space-y-3" onSubmit={handleSubmit((d) => crear.mutate(d))}>
        <Campo etiqueta="Nombre" error={errors.nombre?.message} {...register('nombre')} />
        <Campo etiqueta="Apellidos" error={errors.apellidos?.message} {...register('apellidos')} />
        <Campo
          etiqueta="Número de control"
          error={errors.numeroControl?.message}
          {...register('numeroControl')}
        />
        <Campo
          etiqueta="Correo"
          type="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <Campo
          etiqueta="Teléfono (opcional)"
          type="tel"
          error={errors.telefono?.message}
          {...register('telefono')}
        />
        <CampoSeleccion
          etiqueta="Tipo de usuario"
          error={errors.tipoUsuario?.message}
          {...register('tipoUsuario')}
        >
          <option value="ESTUDIANTE">Estudiante</option>
          <option value="INVITADO">Invitado</option>
        </CampoSeleccion>
        <Campo
          etiqueta="Contraseña"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />
        {crear.isError && <EstadoError error={crear.error} />}
        <button type="submit" className={`${boton} w-full`} disabled={crear.isPending}>
          {crear.isPending ? 'Creando…' : 'Crear cuenta'}
        </button>
      </form>
      <p className="text-sm">
        ¿Ya tienes cuenta?{' '}
        <Link
          to="/login"
          state={state}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Inicia sesión
        </Link>
      </p>
    </PantallaSesion>
  )
}
