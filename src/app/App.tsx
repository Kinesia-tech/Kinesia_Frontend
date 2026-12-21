import { BrowserRouter } from 'react-router'
import { AppProviders } from '@/app/providers/AppProviders'
import { AppRouter } from '@/app/router/AppRouter'

/**
 * Componente raíz de la SPA KINESIA.
 */
export function App() {
  // BrowserRouter permite navegar por URL sin recargar el documento con cada enlace interno.
  // Los providers envuelven al router para que las páginas y los guards compartan la misma sesión.
  return (
    <BrowserRouter>
      <AppProviders>
        <AppRouter />
      </AppProviders>
    </BrowserRouter>
  )
}

export default App
