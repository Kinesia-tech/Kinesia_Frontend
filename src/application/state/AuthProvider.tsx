import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { AuthContext } from '@/application/state/authContext'
import type {
  AppUser,
  AuthSession,
  LoginCredentials,
  RegisterPayload,
  WorkspaceRole,
} from '@/domain/entities/user'
import type { AuthRepository } from '@/domain/repositories/AuthRepository'
import type { Result } from '@/shared/types/result'

interface AuthProviderProps {
  repository: AuthRepository
  children: ReactNode
}

/**
 * Proveedor de estado de sesión para la SPA.
 * Recibe el repositorio por inyección de dependencias para respetar la arquitectura por capas.
 */
export function AuthProvider({ repository, children }: AuthProviderProps) {
  const [session, setSession] = useState<AuthSession | null>(() => repository.getSession())

  const openSession = useCallback(
    (user: AppUser) => {
      const nextSession: AuthSession = { user, showWelcome: true }
      repository.saveSession(nextSession)
      setSession(nextSession)
    },
    [repository],
  )

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<Result<AppUser, string>> => {
      const result = await repository.login(credentials)
      if (result.ok) {
        openSession(result.value)
      }
      return result
    },
    [openSession, repository],
  )

  const register = useCallback(
    async (payload: RegisterPayload): Promise<Result<AppUser, string>> => {
      const result = await repository.register(payload)
      if (result.ok) {
        openSession(result.value)
      }
      return result
    },
    [openSession, repository],
  )

  const enterDemo = useCallback(
    (role: WorkspaceRole): AppUser => {
      const demoUser = repository.startDemo(role)
      openSession(demoUser)
      return demoUser
    },
    [openSession, repository],
  )

  const logout = useCallback(() => {
    repository.clearSession()
    setSession(null)
  }, [repository])

  const dismissWelcome = useCallback(() => {
    setSession((current) => {
      if (!current) {
        return null
      }
      const updated: AuthSession = { ...current, showWelcome: false }
      repository.saveSession(updated)
      return updated
    })
  }, [repository])

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      showWelcome: session?.showWelcome ?? false,
      login,
      register,
      enterDemo,
      logout,
      dismissWelcome,
    }),
    [session, login, register, enterDemo, logout, dismissWelcome],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
