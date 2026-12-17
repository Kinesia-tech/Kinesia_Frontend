import type { ActivityEntry, Course } from '@/domain/entities/course'

/**
 * Servicios puros de dominio para calcular el avance del estudiante.
 */

export function countCompletedCourseLessons(course: Course, history: readonly ActivityEntry[]): number {
  const prefix = `${course.id}:`
  return history.filter((entry) => entry.key.startsWith(prefix)).length
}

export function calculateOverallProgress(
  courses: readonly Course[],
  history: readonly ActivityEntry[],
): { completedLessons: number; totalLessons: number; percentage: number } {
  const completedLessons = courses.reduce(
    (sum, course) => sum + countCompletedCourseLessons(course, history),
    0,
  )
  const totalLessons = courses.reduce((sum, course) => sum + course.lessons.length, 0)
  const percentage = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0

  return { completedLessons, totalLessons, percentage }
}

export function formatKinesiaCode(userId: string): string {
  const normalized = userId.replace(/-/g, '').toUpperCase().slice(0, 8)
  return `KIN-${normalized}`
}
