import { useAdminOverview } from '@/features/staff/presentation/hooks/useAdminOverview'
import { StaffMetricsGrid } from '@/features/staff/presentation/components/StaffMetricsGrid'
import { PageHeading } from '@/shared/ui/PageHeading'

/**
 * Panel global de métricas del Administrador (/admin/overview).
 */
export default function AdminOverviewPage() {
  const {
    activeInstitutions,
    activeUsers,
    suspendedRecords,
  } = useAdminOverview()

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
