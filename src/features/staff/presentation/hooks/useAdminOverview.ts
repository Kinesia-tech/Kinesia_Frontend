import { useStaff } from '@/features/staff/application/state/staffContext'

/**
 * Calcula los totales del panel administrativo a partir de los registros compartidos.
 * Las cifras se derivan de esos registros para que cambien cuando se crea o actualiza una cuenta.
 */
export function useAdminOverview() {
  const { records } = useStaff()

  const activeInstitutions = records.filter(
    (row) => row.kind === 'Institución' && row.active,
  ).length

  const activeUsers = records.filter(
    (row) => (row.kind === 'Profesor' || row.kind === 'Estudiante') && row.active,
  ).length

  const suspendedRecords = records.filter((row) => !row.active).length

  return {
    activeInstitutions,
    activeUsers,
    suspendedRecords,
  }
}
