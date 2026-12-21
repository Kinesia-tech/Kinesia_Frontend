import { useTeacherProgress } from '@/features/staff/presentation/hooks/useTeacherProgress'
import { StaffMetricsGrid } from '@/features/staff/presentation/components/StaffMetricsGrid'
import { PageHeading } from '@/shared/ui/PageHeading'
import { Pill } from '@/shared/ui/Pill'
import { CARD_CLASS } from '@/shared/ui/styles'

/**
 * Vista de progreso general del Profesor (/teacher/progress).
 */
export default function TeacherProgressPage() {
  const {
    activeCourseCount,
    averageProgress,
    averageAccuracy,
    courseSummaries,
  } = useTeacherProgress()

  return (
    <>
      <PageHeading label="PROFESOR · DEMOSTRACIÓN" title="Progreso General">
        Datos de ejemplo. Los cambios de esta vista no modifican registros reales.
      </PageHeading>

      <StaffMetricsGrid
        values={[
          { title: 'Salas activas', value: activeCourseCount },
          { title: 'Progreso promedio', value: averageProgress },
          { title: 'Precisión promedio (ejemplo)', value: averageAccuracy },
        ]}
      />

      <div className="grid gap-3 sm:grid-cols-2">
        {courseSummaries.map((course) => (
          <article key={course.code} className={`${CARD_CLASS} p-5`}>
            <Pill>{course.code}</Pill>
            <h2 className="mt-2 font-extrabold">{course.name}</h2>
            <p className="mt-2 text-sm text-slate-600">
              {course.studentCount > 0
                ? `${course.percentage}% de avance promedio`
                : 'Sin actividad registrada'}
            </p>
            <progress
              className="mt-2 w-full accent-kin"
              aria-label={`Avance de ${course.name}`}
              value={course.percentage}
              max={100}
            />
          </article>
        ))}
      </div>
    </>
  )
}
