import type { ActivityEntry } from '@/features/learning/domain/entities/activity'
import type { Course, CourseLevel } from '@/features/learning/domain/entities/course'

/**
 * Servicios puros de dominio para calcular el avance del estudiante.
 */

export interface LevelProgressSummary {
  label: 'Básico' | 'Intermedio' | 'Avanzado'
  courseLevel: CourseLevel
  completedLessons: number
  totalLessons: number
  percentage: number
  estimatedWords: number
}

export interface QuickProgressMetrics {
  practicedSignsCount: number
  streakDays: number
  lastGameTitle: string | null
}

const LEVEL_CATALOG: readonly {
  label: LevelProgressSummary['label']
  courseLevel: CourseLevel
  estimatedWords: number
}[] = [
  { label: 'Básico', courseLevel: 'Principiante', estimatedWords: 40 },
  { label: 'Intermedio', courseLevel: 'Intermedio', estimatedWords: 35 },
  { label: 'Avanzado', courseLevel: 'Avanzado', estimatedWords: 25 },
]

export function countCompletedCourseLessons(course: Course, history: readonly ActivityEntry[]): number {
  // Las actividades de curso usan claves como "alfabeto:0"; el prefijo permite agruparlas.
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
  // Comprobamos el total para evitar dividir entre cero cuando el catálogo está vacío.
  const percentage = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0

  return { completedLessons, totalLessons, percentage }
}

/**
 * Calcula el avance por nivel (Básico, Intermedio, Avanzado) sobre el programa de ~100 palabras.
 */
export function calculateProgressByLevel(
  courses: readonly Course[],
  history: readonly ActivityEntry[],
): LevelProgressSummary[] {
  return LEVEL_CATALOG.map((item) => {
    const levelCourses = courses.filter((course) => course.level === item.courseLevel)
    const completedLessons = levelCourses.reduce(
      (sum, course) => sum + countCompletedCourseLessons(course, history),
      0,
    )
    const totalLessons = levelCourses.reduce((sum, course) => sum + course.lessons.length, 0)
    const percentage = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0

    return {
      label: item.label,
      courseLevel: item.courseLevel,
      completedLessons,
      totalLessons,
      percentage,
      estimatedWords: item.estimatedWords,
    }
  })
}

/**
 * Extrae métricas rápidas para la vista de perfil: señas practicadas, racha y último juego.
 */
export function extractQuickProgressMetrics(
  history: readonly ActivityEntry[],
): QuickProgressMetrics {
  const practicedSignsCount = history.length

  // Esta métrica del prototipo cuenta días distintos con actividad; no comprueba que sean consecutivos.
  const activeDates = new Set(
    history.map((entry) => entry.date.slice(0, 10)).filter((day) => day.length === 10),
  )

  // Buscamos el último juego o práctica con cámara realizada
  const latestGame = history.find(
    (entry) => entry.key.startsWith('game:') || entry.key.startsWith('camera:'),
  )

  const lastGameTitle = latestGame
    ? latestGame.key.startsWith('camera:')
      ? 'Imita el modelo'
      : latestGame.title
    : null

  return {
    practicedSignsCount,
    streakDays: activeDates.size,
    lastGameTitle,
  }
}
