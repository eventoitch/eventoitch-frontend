import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { crearCategoria, getCategoria, updateCategoria } from "@/services/CategoriaService"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

function mensajeError(err) {
  const data = err.response?.data
  if (!data) return "No se pudo conectar con el microservicio."
  if (typeof data === "string") return data
  if (data.message) return data.message
  return Object.values(data).join(". ")
}

export const CategoriaComponent = () => {
  const navegar = useNavigate()
  const { id } = useParams()

  const [nombre, setNombre] = useState("")
  const [descripcion, setDescripcion] = useState("")
  const [colorIdentificador, setColorIdentificador] = useState("#1e3a8a")
  const [estatus, setEstatus] = useState(1)
  const [errorApi, setErrorApi] = useState("")

  const [errores, setErrores] = useState({ nombre: "", descripcion: "" })

  useEffect(() => {
    if (id) {
      getCategoria(id)
        .then((response) => {
          setNombre(response.data.nombre ?? "")
          setDescripcion(response.data.descripcion ?? "")
          setColorIdentificador(response.data.colorIdentificador ?? "#1e3a8a")
          setEstatus(response.data.estatus ?? 1)
        })
        .catch((err) => setErrorApi(mensajeError(err)))
    }
  }, [id])

  function validaForm() {
    const newErrors = {
      nombre: !nombre.trim()
        ? "El nombre es obligatorio"
        : nombre.length > 80
        ? "El nombre no debe exceder 80 caracteres"
        : "",
      descripcion:
        descripcion.length > 255 ? "La descripción no debe exceder 255 caracteres" : "",
    }
    setErrores(newErrors)
    return Object.values(newErrors).every((e) => e === "")
  }

  const guardarCategoria = (e) => {
    e.preventDefault()
    setErrorApi("")
    if (!validaForm()) return

    const categoria = {
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      colorIdentificador,
      estatus,
    }
    const peticion = id ? updateCategoria(id, categoria) : crearCategoria(categoria)

    peticion
      .then(() => navegar("/categorias"))
      .catch((err) => {
        console.error(err)
        setErrorApi(mensajeError(err))
      })
  }

  return (
    <div className="mx-auto max-w-lg">
      <Card>
        <CardHeader>
          <CardTitle>{id ? "Modificar categoría" : "Agregar categoría"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={guardarCategoria} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nombre">Nombre</Label>
              <Input
                id="nombre"
                placeholder="Ej. Académico"
                maxLength={80}
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
              />
              {errores.nombre && <p className="text-sm text-destructive">{errores.nombre}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="descripcion">Descripción (opcional)</Label>
              <Input
                id="descripcion"
                placeholder="Descripción de la categoría"
                maxLength={255}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
              />
              {errores.descripcion && (
                <p className="text-sm text-destructive">{errores.descripcion}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="color">Color identificador</Label>
              <div className="flex items-center gap-3">
                <input
                  id="color"
                  type="color"
                  value={colorIdentificador}
                  onChange={(e) => setColorIdentificador(e.target.value)}
                  className="h-9 w-14 cursor-pointer rounded border"
                />
                <span className="text-sm text-muted-foreground">{colorIdentificador}</span>
              </div>
            </div>

            {errorApi && <p className="text-sm text-destructive">{errorApi}</p>}

            <div className="flex gap-2">
              <Button type="submit" className="flex-1">Guardar</Button>
              <Button type="button" variant="outline" onClick={() => navegar("/categorias")}>
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default CategoriaComponent