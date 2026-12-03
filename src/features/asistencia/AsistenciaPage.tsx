import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Tabs } from '@base-ui/react/tabs'
import { PenLine } from 'lucide-react'
import { EncabezadoPagina } from '../../components/Diseno'
import { ConsultaPorId } from '../../components/ConsultaPorId'
import { EstadoVacio } from '../../components/Estados'
import { leerId } from '../../components/leerId'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { registraAsistencia } from '../../roles/roles'
import { useRol } from '../../roles/useRol'
import { SelectorEvento } from '../eventos/SelectorEvento'
import { AsistenciaDeEstudiante } from './AsistenciaDeEstudiante'
import { AsistenciaDeEvento } from './AsistenciaDeEvento'
import { EventosDeHoy } from './EventosDeHoy'
import { RegistrosDeEvento } from './RegistrosDeEvento'
import { RegistroAsistenciaForm } from './RegistroAsistenciaForm'

type Vista = 'hoy' | 'evento' | 'estudiante'

export function AsistenciaPage() {
  // Docente, organizador y administrador registran; el estudiante no entra a esta pantalla.
  const registra = registraAsistencia(useRol().rol)
  const [params, setParams] = useSearchParams()
  const [manual, setManual] = useState(false)
  const eventoId = leerId(params.get('evento'))
  const estudianteId = leerId(params.get('estudiante'))

  const vistas: { valor: Vista; nombre: string }[] = [
    ...(registra ? [{ valor: 'hoy' as const, nombre: 'Hoy' }] : []),
    { valor: 'evento', nombre: 'Por evento' },
    { valor: 'estudiante', nombre: 'Por estudiante' },
  ]
  // Un enlace con ?evento= o ?estudiante= abre directo su pestaña.
  const porEnlace: Vista | undefined = eventoId ? 'evento' : estudianteId ? 'estudiante' : undefined
  const pedida = params.get('vista') ?? porEnlace
  const vista = vistas.find((v) => v.valor === pedida)?.valor ?? vistas[0].valor

  const cambiar = (clave: string, valor: string | undefined) => {
    const nuevos = new URLSearchParams(params)
    if (valor) nuevos.set(clave, valor)
    else nuevos.delete(clave)
    setParams(nuevos)
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div className="-mb-6">
        <EncabezadoPagina titulo="Asistencia" descripcion="Pasa lista y revisa el avance.">
          {registra && (
            <Button variant="outline" size="lg" onClick={() => setManual(true)}>
              <PenLine />
              Registro manual o QR
            </Button>
          )}
        </EncabezadoPagina>
      </div>

      <Tabs.Root value={vista} onValueChange={(v) => cambiar('vista', String(v))}>
        <Tabs.List aria-label="Vistas de asistencia" className="flex gap-1 border-b">
          {vistas.map((v) => (
            <Tabs.Tab
              key={v.valor}
              value={v.valor}
              className="-mb-px border-b-2 border-transparent px-4 py-2.5 text-sm font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-active:border-primary data-active:text-foreground"
            >
              {v.nombre}
            </Tabs.Tab>
          ))}
        </Tabs.List>

        {registra && (
          <Tabs.Panel value="hoy" className="pt-6">
            <EventosDeHoy />
          </Tabs.Panel>
        )}

        <Tabs.Panel value="evento" className="flex flex-col gap-6 pt-6">
          <div className="max-w-md">
            <SelectorEvento
              valor={eventoId}
              onElegir={(id) => cambiar('evento', id ? String(id) : undefined)}
              opcionVacia="Elige un evento"
              etiquetaId="Consultar evento (id)"
            />
          </div>
          {eventoId ? (
            <>
              <AsistenciaDeEvento key={`inscritos-${eventoId}`} eventoId={eventoId} />
              <RegistrosDeEvento key={`registros-${eventoId}`} eventoId={eventoId} />
            </>
          ) : (
            <EstadoVacio mensaje="Elige un evento para ver sus inscritos y su avance" />
          )}
        </Tabs.Panel>

        <Tabs.Panel value="estudiante" className="flex flex-col gap-6 pt-6">
          <div className="max-w-md">
            <ConsultaPorId
              etiqueta="Consultar estudiante (id)"
              valor={estudianteId}
              onConsultar={(id) => cambiar('estudiante', String(id))}
            />
          </div>
          {estudianteId ? (
            <AsistenciaDeEstudiante estudianteId={estudianteId} />
          ) : (
            <EstadoVacio mensaje="Escribe el id de un estudiante para ver su avance" />
          )}
        </Tabs.Panel>
      </Tabs.Root>

      {registra && (
        <Dialog open={manual} onOpenChange={setManual}>
          <DialogContent className="max-h-[90vh] gap-5 overflow-y-auto p-5 sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Registrar asistencia</DialogTitle>
              <DialogDescription>Se registra siempre para el día de hoy.</DialogDescription>
            </DialogHeader>
            {manual && <RegistroAsistenciaForm eventoId={eventoId} />}
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
