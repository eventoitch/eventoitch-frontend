import { ModeToggle } from '@/shared/components/mode-toggle'

/**
 * Pagina de los bloques login-04 y signup-04 de shadcn: fondo `bg-muted` con el contenido
 * centrado, mas el selector de tema.
 */
export function AuthPage({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
      <div className="absolute top-4 right-4">
        <ModeToggle />
      </div>
      <div className="w-full max-w-sm md:max-w-4xl">{children}</div>
    </div>
  )
}
