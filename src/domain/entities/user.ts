/**
 * Entidades de usuario, roles y sesión del dominio KINESIA.
 * Esta capa es TypeScript puro y no depende de React ni del backend.
 */

export type WorkspaceRole = 'student' | 'teacher' | 'institution' | 'admin'

export type LearningLevel = 'basic' | 'intermediate' | 'advanced'

export type VideoPlaybackSpeed = 0.5 | 0.75 | 1 | 1.25

export interface StudentPreferences {
  subtitlesEnabled: boolean
  videoSpeed: VideoPlaybackSpeed
  cameraConsentAccepted: boolean
  cameraConsentDate: string | null
}

export interface ProfileUpdatePayload {
  name: string
  avatarUrl?: string
}

export interface AppUser {
  id: string
  name: string
  email: string
  role: WorkspaceRole
  level: LearningLevel
  code: string
  isDemo: boolean
  avatarUrl?: string
}

export interface AuthSession {
  user: AppUser
  showWelcome: boolean
}

export interface LoginCredentials {
  email: string
  password: string
  selectedRole?: WorkspaceRole
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
  level: LearningLevel
}

/** Etiquetas visibles en español para cada rol de la plataforma */
export const ROLE_LABELS: Record<WorkspaceRole, string> = {
  student: 'Estudiante',
  teacher: 'Profesor',
  institution: 'Institución',
  admin: 'Administrador global',
}

/** Ruta inicial a la que se redirige al usuario según su rol */
export const ROLE_DEFAULT_ROUTES: Record<WorkspaceRole, string> = {
  student: '/student',
  teacher: '/teacher/courses',
  institution: '/institution/overview',
  admin: '/admin/overview',
}

export function getRoleLabel(role: WorkspaceRole): string {
  return ROLE_LABELS[role]
}

export function getDefaultRouteForRole(role: WorkspaceRole): string {
  return ROLE_DEFAULT_ROUTES[role]
}
