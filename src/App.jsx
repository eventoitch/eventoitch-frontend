import { Routes, Route } from "react-router-dom"
import Layout from "@/components/layout/layout"
import Home from "@/pages/Home"
import NotFound from "@/pages/NotFound"
import { modules } from "@/config/modules"

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        {modules.flatMap((m) =>
  m.routes.map((r) => (
    <Route key={r.path} path={r.path} element={r.element} />
  ))
)}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}