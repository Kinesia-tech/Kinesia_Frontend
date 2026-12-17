import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '@/application/state/authContext'
import { getDefaultRouteForRole, type WorkspaceRole } from '@/domain/entities/user'

interface RoleGuardProps {
  allowedRole: WorkspaceRole
  children: ReactNode
}

/**
 * Guardia de rutas por rol para proteger los espacios privados de la SPA.
 */
export function RoleGuard({ allowedRole, children }: RoleGuardProps) {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.role !== allowedRole) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />
  }

  return <>{children}</>
}
