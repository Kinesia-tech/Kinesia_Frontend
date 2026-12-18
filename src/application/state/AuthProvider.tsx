import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { AuthContext } from '@/application/state/authContext'
import type {
  AppUser,
  AuthSession,
  LoginCredentials,
  ProfileUpdatePayload,
  RegisterPayload,
  StudentPreferences,
  WorkspaceRole,
} from '@/domain/entities/user'
import type { AuthRepository } from '@/domain/repositories/AuthRepository'
import type { Result } from '@/shared/types/result'

const FALLBACK_PREFERENCES: StudentPreferences = {
  subtitlesEnabled: true,
  videoSpeed: 1,
  cameraConsentAccepted: true,
  cameraConsentDate: '2026-12-17',
}

interface AuthProviderProps {
  repository: AuthRepository
  children: ReactNode
}

/**
 * Proveedor de estado de sesión y preferencias de usuario para la SPA.
 * Recibe el repositorio por inyección de dependencias para respetar la arquitectura por capas.
 */
export function AuthProvider({ repository, children }: AuthProviderProps) {
  const [session, setSession] = useState<AuthSession | null>(() => repository.getSession())
  const activeUserId = session?.user.id ?? null

  const [preferences, setPreferences] = useState<StudentPreferences>(() =>
    activeUserId ? repository.getPreferences(activeUserId) : FALLBACK_PREFERENCES,
  )

  useEffect(() => {
    setPreferences(activeUserId ? repository.getPreferences(activeUserId) : FALLBACK_PREFERENCES)
  }, [activeUserId, repository])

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

  const updateProfile = useCallback(
    (payload: ProfileUpdatePayload) => {
      setSession((current) => {
        if (!current) {
          return null
        }
        const trimmedName = payload.name.trim() || current.user.name
        const updatedUser: AppUser = {
          ...current.user,
          name: trimmedName,
          avatarUrl: payload.avatarUrl,
        }
        const updatedSession: AuthSession = { ...current, user: updatedUser }
        repository.saveSession(updatedSession)
        repository.updateProfile(updatedUser.id, {
          name: trimmedName,
          avatarUrl: payload.avatarUrl,
        })
        return updatedSession
      })
    },
    [repository],
  )

  const updatePreferences = useCallback(
    (partial: Partial<StudentPreferences>) => {
      if (!activeUserId) {
        return
      }
      setPreferences((current) => {
        const next: StudentPreferences = { ...current, ...partial }
        repository.savePreferences(activeUserId, next)
        return next
      })
    },
    [activeUserId, repository],
  )

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      showWelcome: session?.showWelcome ?? false,
      preferences,
      login,
      register,
      enterDemo,
      logout,
      dismissWelcome,
      updateProfile,
      updatePreferences,
    }),
    [
      session,
      preferences,
      login,
      register,
      enterDemo,
      logout,
      dismissWelcome,
      updateProfile,
      updatePreferences,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
