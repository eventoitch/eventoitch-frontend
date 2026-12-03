import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { ArrowRight, CircleAlert, Clock, Ticket, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { EncabezadoPagina } from '../../components/Diseno'
import { MODULOS } from '../../app/modulos'
import { buscarEventos } from '../eventos/api'
import { listarUsuarios } from '../usuarios/api'

/** Resumen general, con el mismo estilo de tarjetas que el front anterior. */
export function InicioPage() {
  const eventos = useQuery({ queryKey: ['eventos', 'lista', ''], queryFn: () => buscarEventos('') })
  const usuarios = useQuery({ queryKey: ['usuarios', 'lista'], queryFn: listarUsuarios })

  const lista = eventos.data ?? []
  const activos = lista.filter((e) => !['CANCELADO', 'FINALIZADO'].includes(e.estado))
  const enRiesgo = lista.filter((e) => e.estado === 'EN_RIESGO')
  const organizadores = (usuarios.data ?? []).filter((u) => u.tipoUsuario === 'ORGANIZADOR')

  const tarjetas = [
    { titulo: 'Eventos activos', valor: activos.length, icono: Ticket, consulta: eventos },
    { titulo: 'En riesgo', valor: enRiesgo.length, icono: CircleAlert, consulta: eventos },
    {
      titulo: 'Usuarios activos',
      valor: usuarios.data?.length ?? 0,
      icono: Users,
      consulta: usuarios,
    },
    { titulo: 'Organizadores', valor: organizadores.length, icono: Clock, consulta: usuarios },
  ]
  const pendientes = MODULOS.filter((m) => m.pendiente)

  return (
    <>
      <EncabezadoPagina
        titulo="Inicio"
        descripcion="Resumen general de eventos, usuarios y módulos."
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tarjetas.map(({ titulo, valor, icono: Icono, consulta }) => (
          <Card key={titulo}>
            <CardHeader className="flex-row items-center justify-between pb-2">
              <CardDescription>{titulo}</CardDescription>
              <Icono className="size-4 text-muted-foreground" aria-hidden />
            </CardHeader>
            <CardContent>
              {consulta.isPending ? (
                <Skeleton className="h-8 w-12" />
              ) : consulta.isError ? (
                <p className="text-sm text-destructive">Requiere token</p>
              ) : (
                <p className="text-3xl font-semibold">{valor}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Eventos recientes</CardTitle>
              <CardDescription>Últimos eventos registrados</CardDescription>
            </div>
            <Button variant="ghost" size="sm" render={<Link to="/eventos" />}>
              Ver eventos
              <ArrowRight />
            </Button>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {eventos.isPending && <Skeleton className="h-20 w-full" />}
            {eventos.isError && (
              <p className="text-sm text-destructive">
                No se pudieron cargar los eventos. Pega un token de acceso en el pie del menú.
              </p>
            )}
            {eventos.data?.length === 0 && (
              <p className="text-sm text-muted-foreground">Aún no hay eventos.</p>
            )}
            {[...lista]
              .sort((a, b) => b.idEvento - a.idEvento)
              .slice(0, 6)
              .map((e) => (
                <p key={e.idEvento} className="truncate text-sm font-medium">
                  {e.titulo}
                </p>
              ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Módulos pendientes</CardTitle>
            <CardDescription>Lo que aún falta en el front</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {pendientes.map((m) => (
              <div key={m.ruta} className="rounded-md border border-dashed p-3 text-sm">
                <p className="font-medium">Hace falta: {m.nombre}</p>
                <p className="text-xs text-muted-foreground">{m.pendiente}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  )
}
