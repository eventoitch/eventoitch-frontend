import { Tags, ClipboardList, FileBadge } from "lucide-react"
import { ListaCategoriaComponentes } from "@/componentes/ListaCategoriaComponentes"
import { CategoriaComponent } from "@/componentes/CategoriaComponent"
import { ListaInscripcionComponentes } from "@/componentes/ListaInscripcionComponentes"
import { InscripcionComponent } from "@/componentes/InscripcionComponent"
import { ListaConstanciaComponentes } from "@/componentes/ListaConstanciaComponentes"
import { ConstanciaComponent } from "@/componentes/ConstanciaComponent"

// Cada modulo: label, path e icon (de lucide-react) para el menu lateral, y routes con todas sus pantallas.
export const modules = [
  {
    label: "Categorías",
    path: "/categorias",
    icon: Tags,
    routes: [
      { path: "/categorias", element: <ListaCategoriaComponentes /> },
      { path: "/categoria-add", element: <CategoriaComponent /> },
      { path: "/categorias/editar/:id", element: <CategoriaComponent /> },
    ],
  },
  {
    label: "Inscripciones",
    path: "/inscripciones",
    icon: ClipboardList,
    routes: [
      { path: "/inscripciones", element: <ListaInscripcionComponentes /> },
      { path: "/inscripcion-add", element: <InscripcionComponent /> },
    ],
  },
  {
    label: "Constancias",
    path: "/constancias",
    icon: FileBadge,
    routes: [
      { path: "/constancias", element: <ListaConstanciaComponentes /> },
      { path: "/constancia-add", element: <ConstanciaComponent /> },
    ],
  },
]