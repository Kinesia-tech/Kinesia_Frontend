import { useInstitutionOverview } from '@/features/staff/presentation/hooks/useInstitutionOverview'
import { DEFAULT_SCHOOL_CODE } from '@/features/staff/domain/entities/staffRecord'
import { StaffMetricsGrid } from '@/features/staff/presentation/components/StaffMetricsGrid'
import { PageHeading } from '@/shared/ui/PageHeading'
import { Pill } from '@/shared/ui/Pill'
import { CARD_CLASS } from '@/shared/ui/styles'

/**
 * Resumen general del rol Institución (/institution/overview).
 */
export default function InstitutionOverviewPage() {
  const {
    activeSchool,
    schoolTeachers,
    schoolClasses,
    activeStudentsCount,
  } = useInstitutionOverview()

  return (
    <>
      <PageHeading label="INSTITUCIÓN · DEMOSTRACIÓN" title="Resumen">
        Datos de ejemplo. Los cambios de esta vista no modifican registros reales.
      </PageHeading>

      {activeSchool?.active ? (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <strong>{activeSchool.name}</strong>
            <Pill>Código: {DEFAULT_SCHOOL_CODE}</Pill>
          </div>

          <StaffMetricsGrid
            values={[
              { title: 'Profesores vinculados', value: schoolTeachers.length },
              { title: 'Clases activas', value: schoolClasses.length },
              { title: 'Estudiantes activos', value: activeStudentsCount },
            ]}
          />
        </>
      ) : (
        <p className={`${CARD_CLASS} p-5 text-sm`}>
          La institución de ejemplo ya no está activa.
        </p>
      )}
    </>
  )
}
