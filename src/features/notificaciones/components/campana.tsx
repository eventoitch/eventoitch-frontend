import { BellIcon } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/shared/ui/button'
import { useBandeja } from '../queries/useNotificaciones'

/** Acceso a la bandeja desde el encabezado, con los avisos sin leer. */
export function Campana({ usuarioId, ruta }: { usuarioId: number; ruta: string }) {
  const sinLeer = useBandeja(usuarioId).data?.filter((n) => !n.leido).length ?? 0
  return (
    <Button variant="ghost" size="icon" className="relative" asChild>
      <Link
        to={ruta}
        aria-label={sinLeer ? `Notificaciones, ${sinLeer} sin leer` : 'Notificaciones'}
      >
        <BellIcon />
        {sinLeer > 0 && (
          <span
            aria-hidden
            className="absolute -top-0.5 -right-0.5 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground"
          >
            {sinLeer > 9 ? '9+' : sinLeer}
          </span>
        )}
      </Link>
    </Button>
  )
}
