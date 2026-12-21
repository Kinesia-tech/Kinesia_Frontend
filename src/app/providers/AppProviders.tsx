import type { ReactNode } from 'react'
import { AuthProvider } from '@/features/auth/application/state/AuthProvider'
import { ProgressProvider } from '@/features/learning/application/state/ProgressProvider'
import { StaffProvider } from '@/features/staff/application/state/StaffProvider'
import {
  localAuthRepository,
} from '@/features/auth/infrastructure/repositories/localAuthRepository'
import {
  localProgressRepository,
} from '@/features/learning/infrastructure/repositories/localProgressRepository'
import {
  localStaffRepository,
} from '@/features/staff/infrastructure/repositories/localStaffRepository'

interface AppProvidersProps {
  children: ReactNode
}

/**
 * Composition Root de proveedores: inyecta los repositorios de infraestructura en la capa de aplicación.
 */
export function AppProviders({ children }: AppProvidersProps) {
  // Este es el punto donde se elige de dónde vienen los datos: hoy usamos repositorios locales.
  // Pasarlos por props evita que los providers tengan que importar una implementación concreta.
  // AuthProvider va primero porque ProgressProvider necesita saber qué usuario está conectado.
  return (
    <AuthProvider repository={localAuthRepository}>
      <ProgressProvider repository={localProgressRepository}>
        <StaffProvider repository={localStaffRepository}>{children}</StaffProvider>
      </ProgressProvider>
    </AuthProvider>
  )
}
