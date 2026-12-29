import { useState } from 'react'
import { useProgress } from '@/features/learning/application/state/progressContext'
import { KINESIA_COURSES } from '@/features/learning/presentation/data/courseCatalog'

/**
 * Aplica los filtros del catálogo y expone la acción que consulta el progreso de cada curso.
 * La página solo muestra la lista resultante y comunica cambios de selección.
 */
export function useCourses() {
  const { getCourseCompletedCount } = useProgress()
  const [selectedLevel, setSelectedLevel] = useState('Todos')
  const [selectedCategory, setSelectedCategory] = useState('Todas')

  // Los filtros se combinan con &&: un curso debe cumplir nivel y categoría a la vez.
  // La lista se deriva del estado; guardarla en otro useState duplicaría información.
  const filteredCourses = KINESIA_COURSES.filter(
    (course) =>
      (selectedLevel === 'Todos' || course.level === selectedLevel) &&
      (selectedCategory === 'Todas' || course.category === selectedCategory),
  )

  return {
    getCourseCompletedCount,
    selectedLevel,
    setSelectedLevel,
    selectedCategory,
    setSelectedCategory,
    filteredCourses,
  }
}
