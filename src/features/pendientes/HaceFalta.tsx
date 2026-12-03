import { CircleAlert } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { EncabezadoPagina } from '../../components/Diseno'

/** Nota para un modulo o microservicio que todavia no esta listo: "Hace falta: <nombre>". */
export function HaceFalta({ nombre, detalle }: { nombre: string; detalle?: string }) {
  return (
    <>
      <EncabezadoPagina titulo={nombre} />
      <Alert>
        <CircleAlert aria-hidden />
        <AlertTitle>Hace falta: {nombre}</AlertTitle>
        <AlertDescription>
          {detalle ??
            'Este módulo todavía no está listo. Se agregará cuando su microservicio esté disponible.'}
        </AlertDescription>
      </Alert>
    </>
  )
}
