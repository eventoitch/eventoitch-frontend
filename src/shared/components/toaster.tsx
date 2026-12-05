import { Toaster as ToasterShadcn } from '@/shared/ui/sonner'
import { useTheme } from './theme-provider'

/**
 * Toaster de shadcn (sonner) con el tema de nuestro ThemeProvider. El componente generado toma el
 * tema de next-themes, que esta app no usa; aqui se le pasa el nuestro sin editar `shared/ui`.
 */
export function Toaster() {
  const { theme } = useTheme()
  return <ToasterShadcn theme={theme} position="bottom-right" />
}
