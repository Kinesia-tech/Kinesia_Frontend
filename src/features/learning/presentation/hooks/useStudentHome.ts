import { useAuth } from '@/features/auth/application/state/authContext'
import { useProgress } from '@/features/learning/application/state/progressContext'

/**
 * Prepara el saludo y los datos de progreso compartidos que necesita el inicio del estudiante.
 * El cálculo y la persistencia del progreso quedan en la capa de aplicación.
 */
export function useStudentHome() {
  const { user } = useAuth()
  const { completedLessons, totalLessons, overallPercentage, getCourseCompletedCount } =
    useProgress()

  const firstName = (user?.name ?? 'Alex Rivera').split(' ')[0]
  const isDemo = user?.isDemo ?? true

  return {
    completedLessons,
    totalLessons,
    overallPercentage,
    getCourseCompletedCount,
    firstName,
    isDemo,
  }
}
