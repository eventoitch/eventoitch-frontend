import { useQuery } from '@tanstack/react-query'
import { Badge } from '@/components/ui/badge'
import { EncabezadoPagina } from '../../components/Diseno'
import { EstadoCarga, EstadoError, EstadoVacio } from '../../components/Estados'
import { Tabla } from '../../components/Tabla'
import { listarUsuarios, nombreCompleto, type Usuario } from './api'

export function UsuariosPage() {
  const consulta = useQuery({ queryKey: ['usuarios', 'lista'], queryFn: listarUsuarios })

  return (
    <>
      <EncabezadoPagina
        titulo="Usuarios"
        descripcion="Usuarios activos de ms-usuarios. Los organizadores aparecen en Eventos."
      />
      {consulta.isPending ? (
        <EstadoCarga />
      ) : consulta.isError ? (
        <EstadoError error={consulta.error} />
      ) : consulta.data.length === 0 ? (
        <EstadoVacio mensaje="No hay usuarios activos" />
      ) : (
        <Tabla<Usuario>
          etiqueta="Usuarios"
          filas={consulta.data}
          clave={(u) => u.id}
          columnas={[
            { titulo: 'Nombre', celda: (u) => nombreCompleto(u) },
            { titulo: 'Número de control', celda: (u) => u.numeroControl },
            { titulo: 'Correo', celda: (u) => u.email },
            { titulo: 'Teléfono', celda: (u) => u.telefono ?? '—' },
            {
              titulo: 'Tipo',
              celda: (u) => <Badge variant="outline">{u.tipoUsuario}</Badge>,
            },
          ]}
        />
      )}
    </>
  )
}
