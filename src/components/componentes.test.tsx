import { render, screen } from '@testing-library/react'
import { AxiosError, AxiosHeaders } from 'axios'
import { EstadoCarga, EstadoError, EstadoVacio } from './Estados'
import { Tabla } from './Tabla'

describe('componentes compartidos', () => {
  it('la tabla muestra encabezados y filas', () => {
    render(
      <Tabla
        etiqueta="Prueba"
        columnas={[{ titulo: 'Nombre', celda: (f: { n: string }) => f.n }]}
        filas={[{ n: 'Feria' }]}
        clave={(f) => f.n}
      />,
    )

    expect(screen.getByRole('columnheader', { name: 'Nombre' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'Feria' })).toBeInTheDocument()
  })

  it('muestra los estados de carga y vacio', () => {
    render(
      <>
        <EstadoCarga />
        <EstadoVacio mensaje="Sin datos" />
      </>,
    )

    expect(screen.getByRole('status')).toHaveTextContent('Cargando')
    expect(screen.getByText('Sin datos')).toBeInTheDocument()
  })

  it('el estado de error muestra el mensaje y los detalles', () => {
    const config = { headers: new AxiosHeaders() }
    const error = new AxiosError('x', undefined, config, undefined, {
      status: 400,
      statusText: 'Bad Request',
      headers: {},
      config,
      data: { mensaje: 'Datos inválidos', detalles: [{ campo: 'titulo', mensaje: 'obligatorio' }] },
    })

    render(<EstadoError error={error} />)

    expect(screen.getByRole('alert')).toHaveTextContent('Datos inválidos')
    expect(screen.getByRole('alert')).toHaveTextContent('titulo: obligatorio')
  })
})
