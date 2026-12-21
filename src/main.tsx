import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/app/styles/index.css'
import { App } from '@/app/App'

// index.html aporta el elemento root; React administra toda la interfaz dentro de él.
// StrictMode añade comprobaciones en desarrollo para detectar efectos sin limpieza, entre otros problemas.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
