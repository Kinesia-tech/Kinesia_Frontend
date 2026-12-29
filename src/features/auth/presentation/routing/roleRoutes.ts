import type { WorkspaceRole } from '@/features/auth/domain/entities/user'

/**
 * Centralizamos los destinos por rol para que el login y los guards redirijan al mismo lugar.
 * Las URLs pertenecen a la navegación de presentación, no a la entidad de usuario del dominio.
 */
export const ROLE_DEFAULT_ROUTES: Record<WorkspaceRole, string> = {
  student: '/student',
  teacher: '/teacher/courses',
  institution: '/institution/overview',
  admin: '/admin/overview',
}

export function getDefaultRouteForRole(role: WorkspaceRole): string {
  return ROLE_DEFAULT_ROUTES[role]
}
