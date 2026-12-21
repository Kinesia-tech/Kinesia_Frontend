import { useStaff } from '@/features/staff/application/state/staffContext'
import { DEFAULT_SCHOOL_CODE } from '@/features/staff/domain/entities/staffRecord'

/**
 * Relaciona institución, profesores, cursos y estudiantes para preparar las métricas del panel.
 * Un Set permite contar una sola vez a cada estudiante aunque aparezca en varios cursos.
 */
export function useInstitutionOverview() {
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

  return {
    activeSchool,
    schoolTeachers,
    schoolClasses,
    activeStudentsCount,
  }
}
