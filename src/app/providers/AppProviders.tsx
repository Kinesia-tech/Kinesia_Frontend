import type { ReactNode } from 'react'
import { AuthProvider } from '@/application/state/AuthProvider'
import { ProgressProvider } from '@/application/state/ProgressProvider'
import { StaffProvider } from '@/application/state/StaffProvider'
import { localAuthRepository } from '@/infrastructure/repositories/localAuthRepository'
import { localProgressRepository } from '@/infrastructure/repositories/localProgressRepository'
import { localStaffRepository } from '@/infrastructure/repositories/localStaffRepository'

interface AppProvidersProps {
  children: ReactNode
}

/**
 * Composition Root de proveedores: inyecta los repositorios de infraestructura en la capa de aplicación.
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <AuthProvider repository={localAuthRepository}>
      <ProgressProvider repository={localProgressRepository}>
        <StaffProvider repository={localStaffRepository}>{children}</StaffProvider>
      </ProgressProvider>
    </AuthProvider>
  )
}
