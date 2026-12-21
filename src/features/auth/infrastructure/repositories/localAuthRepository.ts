import type {
  AppUser,
  AuthSession,
  LearningLevel,
  LoginCredentials,
  ProfileUpdatePayload,
  RegisterPayload,
  StudentPreferences,
  WorkspaceRole,
} from '@/features/auth/domain/entities/user'
import type { AuthRepository } from '@/features/auth/domain/repositories/AuthRepository'
import { formatKinesiaCode } from '@/features/auth/domain/services/userCode'
import { readStorage, removeStorage, writeStorage } from '@/shared/storage/localStorageAdapter'
import { err, ok, type Result } from '@/shared/types/result'

const SESSION_KEY = 'session'
const ACCOUNTS_KEY = 'accounts'
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const DEFAULT_PREFERENCES: StudentPreferences = {
  subtitlesEnabled: true,
  videoSpeed: 1,
  cameraConsentAccepted: true,
  cameraConsentDate: '2026-12-17',
}

interface StoredAccount {
  id: string
  name: string
  email: string
  password: string
  role: WorkspaceRole
  level: LearningLevel
  code: string
  avatarUrl?: string
}

function buildPreferencesKey(userId: string): string {
  return `preferences:${userId}`
}

/**
 * Implementación local de autenticación respaldada por localStorage.
 * Cuando se conecte el backend NestJS, solo se reemplaza esta implementación usando httpClient.
 */
export const localAuthRepository: AuthRepository = {
  // Estos métodos usan el navegador; este repositorio no hace peticiones HTTP al backend.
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
    // Normalizamos el correo para comparar cuentas sin depender de mayúsculas o espacios externos.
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

    // Devolvemos solo los datos de usuario: la contraseña de la cuenta local no forma parte de la sesión.
    const user: AppUser = {
      id: matchedAccount.id,
      name: matchedAccount.name,
      email: matchedAccount.email,
      role: matchedAccount.role,
      level: matchedAccount.level,
      code: matchedAccount.code,
      isDemo: false,
      avatarUrl: matchedAccount.avatarUrl,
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
    // some responde si ya existe al menos una coincidencia; no necesitamos construir otra lista.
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
    if (role === 'teacher') {
      return {
        id: 'demo-teacher',
        name: 'Mariana Torres',
        email: 'profesor@demo.kinesia.co',
        role,
        level: 'advanced',
        code: 'KIN-P284A',
        isDemo: true,
      }
    }

    if (role === 'institution') {
      return {
        id: 'demo-institution',
        name: 'Colegio Horizonte',
        email: 'institucion@demo.kinesia.co',
        role,
        level: 'advanced',
        code: 'COL-3812',
        isDemo: true,
      }
    }

    if (role === 'admin') {
      return {
        id: 'demo-admin',
        name: 'Administrador KINESIA',
        email: 'admin@demo.kinesia.co',
        role,
        level: 'advanced',
        code: 'ADM-0001',
        isDemo: true,
      }
    }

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

  updateProfile(userId: string, payload: ProfileUpdatePayload): void {
    const accounts = readStorage<StoredAccount[]>(ACCOUNTS_KEY, [])
    const updatedAccounts = accounts.map((account) =>
      account.id === userId
        ? { ...account, name: payload.name, avatarUrl: payload.avatarUrl }
        : account,
    )
    writeStorage(ACCOUNTS_KEY, updatedAccounts)
  },

  getPreferences(userId: string): StudentPreferences {
    return readStorage<StudentPreferences>(buildPreferencesKey(userId), DEFAULT_PREFERENCES)
  },

  savePreferences(userId: string, preferences: StudentPreferences): void {
    writeStorage(buildPreferencesKey(userId), preferences)
  },
}
