import { useStaff } from '@/application/state/staffContext'
import { DEFAULT_SCHOOL_CODE } from '@/domain/entities/staffRecord'
import { StaffMetricsGrid } from '@/presentation/components/common/StaffMetricsGrid'
import { PageHeading } from '@/presentation/components/ui/PageHeading'
import { Pill } from '@/presentation/components/ui/Pill'
import { CARD_CLASS } from '@/presentation/components/ui/styles'

/**
 * Resumen general del rol Institución (/institution/overview).
 */
export function InstitutionOverviewPage() {
  const { records } = useStaff()

  const activeSchool = records.find((row) => row.code === DEFAULT_SCHOOL_CODE)
  const schoolTeachers = records.filter(
    (row) => row.kind === 'Profesor' && row.school === DEFAULT_SCHOOL_CODE,
  )
  const schoolClasses = records.filter(
    (row) =>
      row.kind === 'Curso' &&
      row.active &&
      schoolTeachers.some((teacher) => teacher.active && teacher.code === row.teacher),
  )
  const enrolledStudentCodes = new Set(schoolClasses.flatMap((course) => course.students ?? []))
  const activeStudentsCount = records.filter(
    (row) => row.active && enrolledStudentCodes.has(row.code),
  ).length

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
