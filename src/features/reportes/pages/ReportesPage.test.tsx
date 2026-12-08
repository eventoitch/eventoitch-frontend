import { screen } from '@testing-library/react'
import MockAdapter from 'axios-mock-adapter'
import { http } from '@/shared/api'
import { renderPagina } from '@/test/render'
import { ReportesPage } from './ReportesPage'

const api = new MockAdapter(http)

describe('ReportesPage', () => {
  afterEach(() => api.reset())

  it('lista los reportes generados con su evento', async () => {
    api.onGet('/eventos/buscar').reply(200, [])
    api.onGet('/reportes').reply(200, [
      {
        id: 1,
        tipoReporte: 'Participación por evento',
        parametrosFiltro: { idEvento: 5 },
        fechaGeneracion: '2026-12-08T02:35:42',
      },
    ])
    renderPagina('/panel/reportes', <ReportesPage />)

    expect(
      await screen.findByRole('button', { name: 'Descargar reporte de Evento 5' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Generar PDF' })).toBeDisabled()
  })
})
