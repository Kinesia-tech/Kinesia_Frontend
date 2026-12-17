import type {
  AppUser,
  AuthSession,
  LoginCredentials,
  RegisterPayload,
  WorkspaceRole,
} from '@/domain/entities/user'
import type { Result } from '@/shared/types/result'

/**
 * Contrato (puerto) de autenticación.
 * Permite cambiar la implementación local por el backend NestJS sin tocar las capas superiores.
 */
export interface AuthRepository {
  getSession(): AuthSession | null
  saveSession(session: AuthSession): void
  clearSession(): void
  login(credentials: LoginCredentials): Promise<Result<AppUser, string>>
  register(payload: RegisterPayload): Promise<Result<AppUser, string>>
  startDemo(role: WorkspaceRole): AppUser
}
