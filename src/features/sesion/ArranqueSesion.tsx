import { useEffect, useState } from 'react'
import { Outlet } from 'react-router'
import { refrescarSesion } from '../../api/http'
import { EstadoCarga } from '../../components/Estados'

/** Al abrir la app intenta recuperar la sesion con la cookie del refresh antes de decidir rutas. */
export function ArranqueSesion() {
  const [listo, setListo] = useState(false)

  useEffect(() => {
    void refrescarSesion().then(() => setListo(true))
  }, [])

  return listo ? <Outlet /> : <EstadoCarga mensaje="Recuperando la sesión…" />
}
