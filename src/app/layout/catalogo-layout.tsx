import { useSesion } from '@/features/auth'
import { AppLayout } from './app-layout'
import { PublicLayout } from './public-layout'

/** El catalogo y el detalle son publicos; con sesion se ven dentro del panel, sin perder el menu. */
export function CatalogoLayout() {
  return useSesion() ? <AppLayout /> : <PublicLayout />
}
