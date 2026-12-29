import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '@/features/auth/application/state/authContext'
import type { WorkspaceRole } from '@/features/auth/domain/entities/user'
import { getDefaultRouteForRole } from '@/features/auth/presentation/routing/roleRoutes'

interface RoleGuardProps {
  allowedRole: WorkspaceRole
  children: ReactNode
}

/**
 * Guardia de rutas por rol para proteger los espacios privados de la SPA.
 */
export function RoleGuard({ allowedRole, children }: RoleGuardProps) {
  const { user } = useAuth()

  // Primero se comprueba la sesión; todavía no se debe mostrar el contenido privado.
  // replace evita conservar en el historial la navegación que acabamos de rechazar.
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Tener sesión no permite entrar a todos los roles: cada uno vuelve a su propio espacio.
  // Este control organiza la navegación; el backend también debe comprobar los permisos.
  if (user.role !== allowedRole) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />
  }

  return <>{children}</>
}
