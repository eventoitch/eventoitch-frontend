import { useEffect, useState } from "react"
import { NavLink, Outlet, useLocation } from "react-router-dom"
import { CalendarDays, House, Menu, X } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { modules } from "@/config/modules"
import { cn } from "@/lib/utils"

// El menu se arma solo con config/modules.jsx: cada integrante agrega ahi su modulo
// (label, path, icon y routes) y aparece en el menu lateral.
const links = [{ label: "Inicio", path: "/", end: true, icon: House }, ...modules]

function MenuLateral({ onNavegar }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center gap-2 border-b border-sidebar-border px-4">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <CalendarDays className="size-4" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold">EventoITCH</p>
          <p className="text-xs text-muted-foreground">Tec. de Chilpancingo</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        <p className="px-2 pb-1 text-xs font-medium text-muted-foreground">Módulos</p>
        {links.map((l) => {
          const Icono = l.icon
          return (
            <NavLink
              key={l.path}
              to={l.path}
              end={l.end}
              onClick={onNavegar}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )
              }
            >
              {Icono && <Icono className="size-4" />}
              {l.label}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <ThemeToggle />
      </div>
    </div>
  )
}

export default function Layout() {
  const [abierto, setAbierto] = useState(false)
  const { pathname } = useLocation()

  // Cierra el menu del celular al cambiar de pagina
  useEffect(() => setAbierto(false), [pathname])

  return (
    <div className="flex min-h-svh bg-background text-foreground">
      {/* Menu fijo en pantallas grandes */}
      <aside className="sticky top-0 hidden h-svh w-60 shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:block">
        <MenuLateral />
      </aside>

      {/* Menu deslizable en celular */}
      {abierto && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setAbierto(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-lg">
            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute top-3 right-2"
              onClick={() => setAbierto(false)}
              aria-label="Cerrar menú"
            >
              <X />
            </Button>
            <MenuLateral onNavegar={() => setAbierto(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-2 border-b px-4 md:hidden">
          <Button variant="ghost" size="icon-sm" onClick={() => setAbierto(true)} aria-label="Abrir menú">
            <Menu />
          </Button>
          <span className="font-semibold">EventoITCH</span>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
