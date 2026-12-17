import type {
  AppUser,
  AuthSession,
  LearningLevel,
  LoginCredentials,
  RegisterPayload,
  WorkspaceRole,
} from '@/domain/entities/user'
import type { AuthRepository } from '@/domain/repositories/AuthRepository'
import { formatKinesiaCode } from '@/domain/services/progressCalculator'
import { readStorage, removeStorage, writeStorage } from '@/infrastructure/storage/localStorageAdapter'
import { err, ok, type Result } from '@/shared/types/result'

const SESSION_KEY = 'session'
const ACCOUNTS_KEY = 'accounts'
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface StoredAccount {
  id: string
  name: string
  email: string
  password: string
  role: WorkspaceRole
  level: LearningLevel
  code: string
}

/**
 * Implementación local de autenticación respaldada por localStorage.
 * Cuando se conecte el backend NestJS, solo se reemplaza esta implementación usando httpClient.
 */
export const localAuthRepository: AuthRepository = {
  getSession(): AuthSession | null {
    return readStorage<AuthSession | null>(SESSION_KEY, null)
  },

  saveSession(session: AuthSession): void {
    writeStorage(SESSION_KEY, session)
  },

  clearSession(): void {
    removeStorage(SESSION_KEY)
  },

  async login(credentials: LoginCredentials): Promise<Result<AppUser, string>> {
    const normalizedEmail = credentials.email.trim().toLowerCase()

    if (!EMAIL_PATTERN.test(normalizedEmail) || !credentials.password) {
      return err('Ingresa un correo y una contraseña válidos.')
    }

    const accounts = readStorage<StoredAccount[]>(ACCOUNTS_KEY, [])
    const matchedAccount = accounts.find(
      (account) =>
        account.email === normalizedEmail && account.password === credentials.password,
    )

    if (!matchedAccount) {
      return err('Correo o contraseña incorrectos. Crea una cuenta o prueba el modo demo.')
    }

    const user: AppUser = {
      id: matchedAccount.id,
      name: matchedAccount.name,
      email: matchedAccount.email,
      role: matchedAccount.role,
      level: matchedAccount.level,
      code: matchedAccount.code,
      isDemo: false,
    }

    return ok(user)
  },

  async register(payload: RegisterPayload): Promise<Result<AppUser, string>> {
    const trimmedName = payload.name.trim()
    const normalizedEmail = payload.email.trim().toLowerCase()

    if (trimmedName.length < 2) {
      return err('Escribe tu nombre completo (mínimo 2 caracteres).')
    }
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      return err('Escribe un correo electrónico válido.')
    }
    if (payload.password.length < 8) {
      return err('La contraseña debe tener al menos 8 caracteres.')
    }

    const accounts = readStorage<StoredAccount[]>(ACCOUNTS_KEY, [])
    const alreadyExists = accounts.some((account) => account.email === normalizedEmail)

    if (alreadyExists) {
      return err('Ya existe una cuenta registrada con ese correo.')
    }

    const id = crypto.randomUUID()
    const newAccount: StoredAccount = {
      id,
      name: trimmedName,
      email: normalizedEmail,
      password: payload.password,
      role: 'student',
      level: payload.level,
      code: formatKinesiaCode(id),
    }

    writeStorage(ACCOUNTS_KEY, [...accounts, newAccount])

    const user: AppUser = {
      id: newAccount.id,
      name: newAccount.name,
      email: newAccount.email,
      role: newAccount.role,
      level: newAccount.level,
      code: newAccount.code,
      isDemo: false,
    }

    return ok(user)
  },

  startDemo(role: WorkspaceRole): AppUser {
    return {
      id: `demo-${role}`,
      name: 'Alex Rivera',
      email: `${role}@demo.kinesia.co`,
      role,
      level: 'basic',
      code: 'KIN-8492A',
      isDemo: true,
    }
  },
}
