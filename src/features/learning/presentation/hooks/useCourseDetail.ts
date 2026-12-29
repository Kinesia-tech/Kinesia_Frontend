import { useParams } from 'react-router'
import { useProgress } from '@/features/learning/application/state/progressContext'
import { KINESIA_COURSES } from '@/features/learning/domain/catalogs/courses'

/**
 * Lee el identificador del curso desde la URL y prepara su destino de práctica.
 * Si no encuentra el curso, devuelve undefined para que la página muestre su estado de contenido no encontrado.
 */
export function useCourseDetail() {
  const { courseId } = useParams<{ courseId: string }>()
  const { isActivityCompleted, recordActivity } = useProgress()

  const course = KINESIA_COURSES.find((item) => item.id === courseId)

  // Enlace directo a la práctica relacionada con la temática del curso
  const practiceDestination =
    course?.id === 'alfabeto'
      ? '/student/alphabet'
      : course?.id === 'familia'
        ? '/student/games'
        : '/student/camera/K'

  return {
    practiceDestination,
    isActivityCompleted,
    recordActivity,
    course,
  }
}
