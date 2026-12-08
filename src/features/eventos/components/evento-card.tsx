import { CalendarClockIcon, ClockIcon, MapPinIcon, SunIcon, UsersIcon } from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router'
import { rutaEvento } from '@/shared/config/rutas'
import { Badge } from '@/shared/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card'
import { etiquetaTemporal, type EventoCatalogo } from '../lib/catalogo'
import { AVISOS } from '../lib/avisos'
import { imagenDeEvento } from '../lib/imagenes-portada'
import { hastaCuando, horario } from '../lib/formato'
import { AgregarCalendario } from './agregar-calendario'
import { BloqueFecha } from './bloque-fecha'

/**
 * Tarjeta del catalogo. La fecha va en un bloque de calendario porque es lo primero que se busca;
 * los badges marcan lo inmediato (hoy, en curso) y los cambios del evento. El pie lleva horario,
 * lugar y la accion de agregar al calendario.
 */
export function EventoCard({ item, hoy }: { item: EventoCatalogo; hoy: string }) {
  const { evento, proxima } = item
  const idTitulo = useId()
  const cuando = proxima && etiquetaTemporal(proxima, hoy)
  const aviso = AVISOS[evento.estado]
  const hasta = proxima && hastaCuando(proxima)
  const imagen = imagenDeEvento(evento)

  return (
    <article aria-labelledby={idTitulo} className="h-full">
      <Card className="relative h-full gap-4 pt-0 transition focus-within:ring-2 focus-within:ring-ring/50 hover:-translate-y-0.5 hover:shadow-lg motion-reduce:transform-none">
        <img
          src={imagen.src}
          alt=""
          loading="lazy"
          className="h-36 w-full object-cover"
          style={{ objectPosition: imagen.foco }}
        />
        <CardHeader className="flex flex-row items-start gap-4">
          {proxima ? (
            <BloqueFecha fecha={proxima.fechaInicio} resaltar={cuando !== null} />
          ) : (
            <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-lg border border-dashed text-muted-foreground">
              <CalendarClockIcon className="size-5" aria-hidden />
            </div>
          )}
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            {(cuando || aviso || evento.esAlAireLibre) && (
              <div className="flex flex-wrap gap-1.5">
                {cuando && <Badge>{cuando}</Badge>}
                {aviso && <Badge variant="outline">{aviso}</Badge>}
                {evento.esAlAireLibre && (
                  <Badge variant="secondary">
                    <SunIcon data-icon="inline-start" />
                    Al aire libre
                  </Badge>
                )}
              </div>
            )}
            <CardTitle>
              <h3 id={idTitulo} className="text-base leading-snug text-balance">
                {/* El enlace cubre toda la tarjeta (::after); el boton de calendario queda encima. */}
                <Link
                  to={rutaEvento(evento.idEvento)}
                  className="outline-none after:absolute after:inset-0 after:rounded-xl"
                >
                  {evento.titulo}
                </Link>
              </h3>
            </CardTitle>
            {evento.descripcion && (
              <CardDescription className="line-clamp-2">{evento.descripcion}</CardDescription>
            )}
          </div>
        </CardHeader>
        <CardContent className="mt-auto">
          <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
            {proxima ? (
              <>
                <Dato icono={ClockIcon}>
                  {horario(proxima)}
                  {hasta && <span className="text-foreground/70"> ({hasta.toLowerCase()})</span>}
                </Dato>
                {proxima.nombreEspacio && <Dato icono={MapPinIcon}>{proxima.nombreEspacio}</Dato>}
              </>
            ) : (
              <Dato icono={CalendarClockIcon}>Fecha por confirmar</Dato>
            )}
          </ul>
        </CardContent>
        <CardFooter className="justify-between">
          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
            {evento.cupoMaximo !== null && (
              <>
                <UsersIcon className="size-4" aria-hidden />
                Cupo de {evento.cupoMaximo}
              </>
            )}
          </span>
          <AgregarCalendario item={item} className="relative z-10" />
        </CardFooter>
      </Card>
    </article>
  )
}

function Dato({ icono: Icono, children }: { icono: typeof ClockIcon; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2">
      <Icono className="size-4 shrink-0" aria-hidden />
      <span className="truncate">{children}</span>
    </li>
  )
}
