import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { AuthContext } from '@/features/auth/application/state/authContext'
import type {
  AppUser,
  AuthSession,
  LoginCredentials,
  ProfileUpdatePayload,
  RegisterPayload,
  StudentPreferences,
  WorkspaceRole,
} from '@/features/auth/domain/entities/user'
import type { AuthRepository } from '@/features/auth/domain/repositories/AuthRepository'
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
  // La función inicial se ejecuta al montar el provider, no en cada renderizado.
  // Así restauramos la sesión local antes de que los guards decidan qué página mostrar.
  const [session, setSession] = useState<AuthSession | null>(() => repository.getSession())
  const activeUserId = session?.user.id ?? null

  const [preferences, setPreferences] = useState<StudentPreferences>(() =>
    activeUserId ? repository.getPreferences(activeUserId) : FALLBACK_PREFERENCES,
  )

  // Si cambia la cuenta activa, sus preferencias deben reemplazar las de la cuenta anterior.
  useEffect(() => {
    setPreferences(activeUserId ? repository.getPreferences(activeUserId) : FALLBACK_PREFERENCES)
  }, [activeUserId, repository])

  // useCallback conserva la referencia de esta acción mientras no cambie el repositorio.
  // Los demás callbacks pueden depender de ella sin recibir una función nueva en cada render.
  const openSession = useCallback(
    (user: AppUser) => {
      const nextSession: AuthSession = { user, showWelcome: true }
      // Guardar permite restaurarla al recargar; setSession actualiza la interfaz en esta visita.
      repository.saveSession(nextSession)
      setSession(nextSession)
    },
    [repository],
  )

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<Result<AppUser, string>> => {
      const result = await repository.login(credentials)
      // Un error de credenciales se devuelve como Result para que el formulario pueda mostrarlo.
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

  // Limpiamos tanto la copia persistida como el estado que consultan los guards.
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
        // Creamos un objeto nuevo para que React detecte el cambio sin modificar el anterior.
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

  // El contexto reúne datos y acciones. useMemo reutiliza el objeto si sus dependencias no cambian;
  // cuando cambian, los componentes que consultan el contexto reciben los valores nuevos.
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
