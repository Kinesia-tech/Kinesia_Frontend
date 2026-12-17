import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useAuth } from '@/application/state/authContext'
import { ProgressContext } from '@/application/state/progressContext'
import { KINESIA_COURSES, type ActivityEntry, type Course } from '@/domain/entities/course'
import type { ProgressRepository } from '@/domain/repositories/ProgressRepository'
import {
  calculateOverallProgress,
  countCompletedCourseLessons,
} from '@/domain/services/progressCalculator'

interface ProgressProviderProps {
  repository: ProgressRepository
  children: ReactNode
}

/**
 * Administra el historial de actividades completadas por el usuario activo.
 */
export function ProgressProvider({ repository, children }: ProgressProviderProps) {
  const { user } = useAuth()
  const activeUserId = user?.id ?? null

  const [history, setHistory] = useState<ActivityEntry[]>(() =>
    activeUserId ? repository.getHistory(activeUserId) : [],
  )

  // Sincronizamos el historial cuando cambia el usuario conectado
  useEffect(() => {
    setHistory(activeUserId ? repository.getHistory(activeUserId) : [])
  }, [activeUserId, repository])

  const recordActivity = useCallback(
    (key: string, title: string) => {
      if (!activeUserId) {
        return
      }
      setHistory((previous) => {
        if (previous.some((entry) => entry.key === key)) {
          return previous
        }
        const updated: ActivityEntry[] = [
          { key, title, date: new Date().toISOString() },
          ...previous,
        ]
        repository.saveHistory(activeUserId, updated)
        return updated
      })
    },
    [activeUserId, repository],
  )

  const clearProgress = useCallback(() => {
    if (activeUserId) {
      repository.clearHistory(activeUserId)
    }
    setHistory([])
  }, [activeUserId, repository])

  const getCourseCompletedCount = useCallback(
    (course: Course) => countCompletedCourseLessons(course, history),
    [history],
  )

  const isActivityCompleted = useCallback(
    (key: string) => history.some((entry) => entry.key === key),
    [history],
  )

  const { completedLessons, totalLessons, percentage } = useMemo(
    () => calculateOverallProgress(KINESIA_COURSES, history),
    [history],
  )

  const value = useMemo(
    () => ({
      history,
      completedLessons,
      totalLessons,
      overallPercentage: percentage,
      getCourseCompletedCount,
      isActivityCompleted,
      recordActivity,
      clearProgress,
    }),
    [
      history,
      completedLessons,
      totalLessons,
      percentage,
      getCourseCompletedCount,
      isActivityCompleted,
      recordActivity,
      clearProgress,
    ],
  )

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}
