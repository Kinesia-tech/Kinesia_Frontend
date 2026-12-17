import { useState } from 'react'
import { useProgress } from '@/application/state/progressContext'
import { KINESIA_COURSES } from '@/domain/entities/course'
import { CourseCard } from '@/presentation/components/common/CourseCard'
import { PageHeading } from '@/presentation/components/ui/PageHeading'
import { CARD_CLASS, INPUT_CLASS } from '@/presentation/components/ui/styles'

const LEVEL_OPTIONS = ['Todos', 'Principiante', 'Intermedio', 'Avanzado'] as const
const CATEGORY_OPTIONS = ['Todas', 'Saludos', 'Familia', 'Alfabeto'] as const

/**
 * Catálogo de cursos filtrable por nivel y categoría (/student/courses).
 */
export function CoursesPage() {
  const { getCourseCompletedCount } = useProgress()
  const [selectedLevel, setSelectedLevel] = useState('Todos')
  const [selectedCategory, setSelectedCategory] = useState('Todas')

  const filteredCourses = KINESIA_COURSES.filter(
    (course) =>
      (selectedLevel === 'Todos' || course.level === selectedLevel) &&
      (selectedCategory === 'Todas' || course.category === selectedCategory),
  )

  return (
    <>
      <PageHeading label="RUTA DE APRENDIZAJE" title="Cursos">
        Filtra por nivel y tema para encontrar tu siguiente actividad.
      </PageHeading>

      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-bold">
          Nivel
          <select
            className={INPUT_CLASS}
            value={selectedLevel}
            onChange={(event) => setSelectedLevel(event.target.value)}
          >
            {LEVEL_OPTIONS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>

        <label className="grid gap-1 text-sm font-bold">
          Categoría
          <select
            className={INPUT_CLASS}
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
          >
            {CATEGORY_OPTIONS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
      </div>

      {filteredCourses.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              completedCount={getCourseCompletedCount(course)}
            />
          ))}
        </div>
      ) : (
        <p className={`${CARD_CLASS} p-5 text-sm text-slate-600`}>
          No hay cursos para esta combinación.
        </p>
      )}
    </>
  )
}
