import { Navigate, Outlet } from 'react-router'
import { useAuth } from '@/features/auth/application/state/authContext'
import { getDefaultRouteForRole } from '@/features/auth/presentation/routing/roleRoutes'

/** Evita que una sesión activa vuelva a las pantallas de acceso. */
export function GuestGuard() {
  const { user } = useAuth()

  // Una sesión activa ya puede trabajar; no necesita volver al formulario de acceso.
  if (user) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />
  }

  // Outlet es el lugar donde React Router muestra la ruta hija que coincide con la URL.
  return <Outlet />
}
