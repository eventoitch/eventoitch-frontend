import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { listCategorias, deleteCategoria } from "@/services/CategoriaService"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"

export const ListaCategoriaComponentes = () => {
  const [categorias, setCategorias] = useState([])
  const [error, setError] = useState("")
  const navigate = useNavigate()

  useEffect(() => {
    obtenerTodasCategorias()
  }, [])

  function obtenerTodasCategorias() {
    listCategorias()
      .then((response) => {
        const data = response.data
        setCategorias(Array.isArray(data) ? data : data.content ?? [])
        setError("")
      })
      .catch((err) => {
        console.error(err)
        setError("No se pudieron cargar las categorías. ¿Está corriendo el microservicio?")
      })
  }

  function nuevaCategoria() {
    navigate("/categoria-add")
  }

  function actualizarCategoria(id) {
    navigate(`/categorias/editar/${id}`)
  }

  function eliminarCategoria(id) {
    if (!window.confirm("¿Desactivar esta categoría?")) return
    deleteCategoria(id)
      .then(() => obtenerTodasCategorias())
      .catch((err) => {
        console.error(err)
        setError("No se pudo eliminar la categoría.")
      })
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Lista de Categorías</h1>
        <Button onClick={nuevaCategoria}>Nueva categoría</Button>
      </div>

      {error && <p className="mb-4 text-sm text-destructive">{error}</p>}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Id</TableHead>
            <TableHead>Nombre</TableHead>
            <TableHead>Descripción</TableHead>
            <TableHead>Color</TableHead>
            <TableHead>Estatus</TableHead>
            <TableHead className="text-right">Acción</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {categorias.map((categoria) => (
            <TableRow key={categoria.id}>
              <TableCell>{categoria.id}</TableCell>
              <TableCell>{categoria.nombre}</TableCell>
              <TableCell>{categoria.descripcion}</TableCell>
              <TableCell>
                <span className="flex items-center gap-2">
                  <span
                    className="inline-block h-4 w-4 rounded-full border"
                    style={{ backgroundColor: categoria.colorIdentificador }}
                  />
                  {categoria.colorIdentificador}
                </span>
              </TableCell>
              <TableCell>
                {Number(categoria.estatus) === 0 ? (
                  <Badge variant="outline">Inactivo</Badge>
                ) : (
                  <Badge>Activo</Badge>
                )}
              </TableCell>
              <TableCell className="space-x-2 text-right">
                <Button variant="outline" size="sm" onClick={() => actualizarCategoria(categoria.id)}>
                  Actualizar
                </Button>
                <Button variant="destructive" size="sm" onClick={() => eliminarCategoria(categoria.id)}>
                  Eliminar
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export default ListaCategoriaComponentes