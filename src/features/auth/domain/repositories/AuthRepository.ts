import type {
  AppUser,
  AuthSession,
  LoginCredentials,
  ProfileUpdatePayload,
  RegisterPayload,
  StudentPreferences,
  WorkspaceRole,
} from '@/features/auth/domain/entities/user'
import type { Result } from '@/shared/types/result'

/**
 * Contrato (puerto) de autenticación y preferencias locales de cuenta.
 * Permite cambiar la implementación local por el backend NestJS sin tocar las capas superiores.
 */
export interface AuthRepository {
  getSession(): AuthSession | null
  saveSession(session: AuthSession): void
  clearSession(): void
  login(credentials: LoginCredentials): Promise<Result<AppUser, string>>
  register(payload: RegisterPayload): Promise<Result<AppUser, string>>
  startDemo(role: WorkspaceRole): AppUser
  updateProfile(userId: string, payload: ProfileUpdatePayload): void
  getPreferences(userId: string): StudentPreferences
  savePreferences(userId: string, preferences: StudentPreferences): void
}
