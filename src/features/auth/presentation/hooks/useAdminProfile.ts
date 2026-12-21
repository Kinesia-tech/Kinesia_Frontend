import type { ProfileUpdatePayload } from '@/features/auth/domain/entities/user'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '@/features/auth/application/state/authContext'
import { useStaff } from '@/features/staff/application/state/staffContext'

/**
 * Reúne la cuenta administrativa y sus métricas para separar los cálculos del JSX.
 * Las acciones que recibe la vista se limitan a las disponibles en este perfil.
 */
export function useAdminProfile() {
  const { user, logout, updateProfile } = useAuth()
  const { records } = useStaff()
  const navigate = useNavigate()

  const [showEditDialog, setShowEditDialog] = useState(false)
  const [statusNotice, setStatusNotice] = useState('')

  const displayName = user?.name ?? 'Administrador KINESIA'
  const userEmail = user?.email ?? 'admin@demo.kinesia.co'
  const isDemo = user?.isDemo ?? true

  const metrics = useMemo(() => {
    const activeInstitutions = records.filter(
      (row) => row.kind === 'Institución' && row.active,
    ).length
    const activeUsers = records.filter(
      (row) => (row.kind === 'Profesor' || row.kind === 'Estudiante') && row.active,
    ).length
    const suspendedRecords = records.filter((row) => !row.active).length

    return { activeInstitutions, activeUsers, suspendedRecords }
  }, [records])

  function handleLogout() {
    logout()
    navigate(isDemo ? '/demo' : '/login', { viewTransition: true })
  }

  function handleSaveProfile(payload: ProfileUpdatePayload) {
    updateProfile(payload)
    setShowEditDialog(false)
    setStatusNotice('Perfil administrativo actualizado correctamente.')
  }

  return {
    handleSaveProfile,
    user,
    showEditDialog,
    setShowEditDialog,
    statusNotice,
    displayName,
    userEmail,
    metrics,
    handleLogout,
  }
}
