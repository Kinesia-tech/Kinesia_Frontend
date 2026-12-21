import { useStaff } from '@/features/staff/application/state/staffContext'
import { DEFAULT_TEACHER_CODE } from '@/features/staff/domain/entities/staffRecord'

/**
 * Calcula los promedios globales y los resúmenes de cada curso del profesor.
 * Los porcentajes se preparan antes de renderizar para que la página solo los presente.
 */
export function useTeacherProgress() {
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

  const activeCourseCount = teacherCourses.filter((course) => course.active).length
  const averageProgress = calculateAverage('progress')
  const averageAccuracy = calculateAverage('accuracy')

  // La vista recibe los porcentajes listos para mostrarlos, sin recorrer registros.
  const courseSummaries = teacherCourses.map((course) => {
    const students = teachingStudents.filter((student) => course.students?.includes(student.code))
    const totalProgress = students.reduce((sum, student) => sum + (student.progress ?? 0), 0)
    const percentage = students.length > 0 ? Math.round(totalProgress / students.length) : 0

    return { code: course.code, name: course.name, studentCount: students.length, percentage }
  })

  return {
    activeCourseCount,
    averageProgress,
    averageAccuracy,
    courseSummaries,
  }
}
