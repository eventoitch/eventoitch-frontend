import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { crearConstancia } from "@/services/ConstanciaService"
import { mensajeError } from "@/lib/errores"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

function esIdValido(valor) {
  return Number.isInteger(Number(valor)) && Number(valor) > 0
}

export const ConstanciaComponent = () => {
  const navegar = useNavigate()

  const [estudianteId, setEstudianteId] = useState("")
  const [eventoId, setEventoId] = useState("")
  const [errores, setErrores] = useState({ estudianteId: "", eventoId: "" })
  const [errorApi, setErrorApi] = useState("")
  const [guardando, setGuardando] = useState(false)

  function validaForm() {
    const newErrors = {
      estudianteId: esIdValido(estudianteId)
        ? ""
        : "Ingresa un id de estudiante válido (número positivo)",
      eventoId: esIdValido(eventoId) ? "" : "Ingresa un id de evento válido (número positivo)",
    }
    setErrores(newErrors)
    return Object.values(newErrors).every((e) => e === "")
  }

  const guardarConstancia = (e) => {
    e.preventDefault()
    setErrorApi("")
    if (!validaForm()) return

    setGuardando(true)
    crearConstancia({ estudianteId: Number(estudianteId), eventoId: Number(eventoId) })
      .then(() => navegar("/constancias"))
      .catch((err) => {
        console.error(err)
        setErrorApi(mensajeError(err))
      })
      .finally(() => setGuardando(false))
  }

  return (
    <div className="mx-auto max-w-lg">
      <Card>
        <CardHeader>
          <CardTitle>Generar constancia</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={guardarConstancia} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="estudianteId">Id del estudiante</Label>
              <Input
                id="estudianteId"
                type="number"
                min="1"
                placeholder="Ej. 1"
                value={estudianteId}
                onChange={(e) => setEstudianteId(e.target.value)}
              />
              {errores.estudianteId && (
                <p className="text-sm text-destructive">{errores.estudianteId}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="eventoId">Id del evento</Label>
              <Input
                id="eventoId"
                type="number"
                min="1"
                placeholder="Ej. 1"
                value={eventoId}
                onChange={(e) => setEventoId(e.target.value)}
              />
              {errores.eventoId && <p className="text-sm text-destructive">{errores.eventoId}</p>}
            </div>

            {errorApi && <p className="text-sm text-destructive">{errorApi}</p>}

            <div className="flex gap-2">
              <Button type="submit" className="flex-1" disabled={guardando}>
                {guardando ? "Generando..." : "Generar"}
              </Button>
              <Button type="button" variant="outline" onClick={() => navegar("/constancias")}>
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default ConstanciaComponent