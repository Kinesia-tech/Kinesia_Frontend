import { BrowserRouter, Route, Routes } from "react-router"
import LandingPage from "@/app/pages/LandingPage"
import { PublicLegalPage } from "@/features/workspace/presentation/PublicLegalPage"
import { WorkspaceApp } from "@/features/workspace/presentation/WorkspaceApp"
import { configureGateway } from "@/features/workspace/application/gateway"
import * as liveGateway from "@/features/workspace/infrastructure/api"

configureGateway(liveGateway)

/**
 * Componente raíz de la SPA KINESIA.
 */
export function App() {
  // BrowserRouter permite navegar por URL sin recargar el documento con cada enlace interno.
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/privacidad" element={<PublicLegalPage />} />
      <Route path="/terminos" element={<PublicLegalPage />} />
      <Route path="*" element={<WorkspaceApp />} />
    </Routes>
  )
}

export default App
