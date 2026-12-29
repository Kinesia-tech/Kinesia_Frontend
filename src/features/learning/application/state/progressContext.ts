import { createContext, useContext } from 'react'
import type { ActivityEntry } from '@/features/learning/domain/entities/activity'
import type { Course } from '@/features/learning/domain/entities/course'

export interface ProgressContextValue {
  history: ActivityEntry[]
  completedLessons: number
  totalLessons: number
  overallPercentage: number
  getCourseCompletedCount: (course: Course) => number
  isActivityCompleted: (key: string) => boolean
  recordActivity: (key: string, title: string) => void
  clearProgress: () => void
}

export const ProgressContext = createContext<ProgressContextValue | null>(null)

/**
 * Hook de aplicación para consultar y registrar el avance del estudiante.
 */
export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext)
  if (!context) {
    throw new Error('useProgress debe utilizarse dentro de ProgressProvider')
  }
  return context
}
