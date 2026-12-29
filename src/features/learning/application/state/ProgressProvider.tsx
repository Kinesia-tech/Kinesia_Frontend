import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useAuth } from '@/features/auth/application/state/authContext'
import { ProgressContext } from '@/features/learning/application/state/progressContext'
import { KINESIA_COURSES } from '@/features/learning/domain/catalogs/courses'
import type { ActivityEntry } from '@/features/learning/domain/entities/activity'
import type { Course } from '@/features/learning/domain/entities/course'
import type { ProgressRepository } from '@/features/learning/domain/repositories/ProgressRepository'
import {
  calculateOverallProgress,
  countCompletedCourseLessons,
} from '@/features/learning/domain/services/progressCalculator'

interface ProgressProviderProps {
  repository: ProgressRepository
  children: ReactNode
}

/**
 * Administra el historial de actividades completadas por el usuario activo.
 */
export function ProgressProvider({ repository, children }: ProgressProviderProps) {
  const { user } = useAuth()
  // El historial se guarda por usuario para no mezclar el avance de dos cuentas.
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
        // La clave identifica una actividad: repetirla no vuelve a sumar progreso.
        if (previous.some((entry) => entry.key === key)) {
          return previous
        }
        // La actividad más reciente va al principio; el perfil puede encontrar así la última práctica.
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

  // Las fórmulas viven en el dominio para reutilizarlas sin depender de componentes React.
  // useMemo conserva el resultado mientras no cambie el historial del que depende.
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
