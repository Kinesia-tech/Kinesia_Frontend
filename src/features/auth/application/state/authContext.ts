import { createContext, useContext } from 'react'
import type {
  AppUser,
  LoginCredentials,
  ProfileUpdatePayload,
  RegisterPayload,
  StudentPreferences,
  WorkspaceRole,
} from '@/features/auth/domain/entities/user'
import type { Result } from '@/shared/types/result'

export interface AuthContextValue {
  user: AppUser | null
  showWelcome: boolean
  preferences: StudentPreferences
  login: (credentials: LoginCredentials) => Promise<Result<AppUser, string>>
  register: (payload: RegisterPayload) => Promise<Result<AppUser, string>>
  enterDemo: (role: WorkspaceRole) => AppUser
  logout: () => void
  dismissWelcome: () => void
  updateProfile: (payload: ProfileUpdatePayload) => void
  updatePreferences: (partial: Partial<StudentPreferences>) => void
}

// El contexto comparte la sesión sin pasarla por props a todos los componentes intermedios.
// null permite detectar que alguien intentó usarlo fuera de AuthProvider.
export const AuthContext = createContext<AuthContextValue | null>(null)

/**
 * Hook de aplicación para acceder a la sesión activa en la SPA.
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider')
  }
  return context
}
