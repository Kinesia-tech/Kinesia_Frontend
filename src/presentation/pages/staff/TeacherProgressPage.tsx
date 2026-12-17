import { useStaff } from '@/application/state/staffContext'
import { DEFAULT_TEACHER_CODE } from '@/domain/entities/staffRecord'
import { StaffMetricsGrid } from '@/presentation/components/common/StaffMetricsGrid'
import { PageHeading } from '@/presentation/components/ui/PageHeading'
import { Pill } from '@/presentation/components/ui/Pill'
import { CARD_CLASS } from '@/presentation/components/ui/styles'

/**
 * Vista de progreso general del Profesor (/teacher/progress).
 */
export function TeacherProgressPage() {
  const { records } = useStaff()

  const teacherCourses = records.filter(
    (record) => record.kind === 'Curso' && record.teacher === DEFAULT_TEACHER_CODE,
  )

  const teachingStudents = records.filter(
    (record) =>
      record.kind === 'Estudiante' &&
      record.active &&
      teacherCourses.some((course) => course.students?.includes(record.code)),
  )

  function calculateAverage(property: 'progress' | 'accuracy'): string {
    if (teachingStudents.length === 0) {
      return '—'
    }
    const total = teachingStudents.reduce((sum, student) => sum + (student[property] ?? 0), 0)
    return `${Math.round(total / teachingStudents.length)}%`
  }

  return (
    <>
      <PageHeading label="PROFESOR · DEMOSTRACIÓN" title="Progreso General">
        Datos de ejemplo. Los cambios de esta vista no modifican registros reales.
      </PageHeading>

      <StaffMetricsGrid
        values={[
          { title: 'Salas activas', value: teacherCourses.filter((item) => item.active).length },
          { title: 'Progreso promedio', value: calculateAverage('progress') },
          { title: 'Precisión promedio (ejemplo)', value: calculateAverage('accuracy') },
        ]}
      />

      <div className="grid gap-3 sm:grid-cols-2">
        {teacherCourses.map((course) => {
          const courseStudents = teachingStudents.filter((student) =>
            course.students?.includes(student.code),
          )
          const courseProgress = courseStudents.length
            ? Math.round(
                courseStudents.reduce((sum, student) => sum + (student.progress ?? 0), 0) /
                  courseStudents.length,
              )
            : 0

          return (
            <article key={course.code} className={`${CARD_CLASS} p-5`}>
              <Pill>{course.code}</Pill>
              <h2 className="mt-2 font-extrabold">{course.name}</h2>
              <p className="mt-2 text-sm text-slate-600">
                {courseStudents.length > 0
                  ? `${courseProgress}% de avance promedio`
                  : 'Sin actividad registrada'}
              </p>
              <progress
                className="mt-2 w-full accent-kin"
                aria-label={`Avance de ${course.name}`}
                value={courseProgress}
                max={100}
              />
            </article>
          )
        })}
      </div>
    </>
  )
}
