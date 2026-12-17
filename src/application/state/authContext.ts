import { createContext, useContext } from 'react'
import type {
  AppUser,
  LoginCredentials,
  RegisterPayload,
  WorkspaceRole,
} from '@/domain/entities/user'
import type { Result } from '@/shared/types/result'

export interface AuthContextValue {
  user: AppUser | null
  showWelcome: boolean
  login: (credentials: LoginCredentials) => Promise<Result<AppUser, string>>
  register: (payload: RegisterPayload) => Promise<Result<AppUser, string>>
  enterDemo: (role: WorkspaceRole) => AppUser
  logout: () => void
  dismissWelcome: () => void
}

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
