import { useStaff } from '@/application/state/staffContext'
import { StaffMetricsGrid } from '@/presentation/components/common/StaffMetricsGrid'
import { PageHeading } from '@/presentation/components/ui/PageHeading'

/**
 * Panel global de métricas del Administrador (/admin/overview).
 */
export function AdminOverviewPage() {
  const { records } = useStaff()

  const activeInstitutions = records.filter(
    (row) => row.kind === 'Institución' && row.active,
  ).length

  const activeUsers = records.filter(
    (row) => (row.kind === 'Profesor' || row.kind === 'Estudiante') && row.active,
  ).length

  const suspendedRecords = records.filter((row) => !row.active).length

  return (
    <>
      <PageHeading label="ADMINISTRADOR GLOBAL · DEMOSTRACIÓN" title="Panel Global">
        Datos de ejemplo. Los cambios de esta vista no modifican registros reales.
      </PageHeading>

      <StaffMetricsGrid
        values={[
          { title: 'Instituciones activas', value: activeInstitutions },
          { title: 'Usuarios activos', value: activeUsers },
          { title: 'Registros suspendidos', value: suspendedRecords },
        ]}
      />
    </>
  )
}
