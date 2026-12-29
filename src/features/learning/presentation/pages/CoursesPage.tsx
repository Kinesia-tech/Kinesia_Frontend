import { useCourses } from '@/features/learning/presentation/hooks/useCourses'
import { CourseCard } from '@/features/learning/presentation/components/CourseCard'
import { PageHeading } from '@/shared/ui/PageHeading'
import { CARD_CLASS, INPUT_CLASS } from '@/shared/ui/styles'

const LEVEL_OPTIONS = ['Todos', 'Principiante', 'Intermedio', 'Avanzado'] as const

const CATEGORY_OPTIONS = ['Todas', 'Saludos', 'Familia', 'Alfabeto'] as const

/**
 * Catálogo de cursos filtrable por nivel y categoría (/student/courses).
 */
export default function CoursesPage() {
  const {
    getCourseCompletedCount,
    selectedLevel,
    setSelectedLevel,
    selectedCategory,
    setSelectedCategory,
    filteredCourses,
  } = useCourses()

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
