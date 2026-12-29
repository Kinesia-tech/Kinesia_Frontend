import { useCourseDetail } from '@/features/learning/presentation/hooks/useCourseDetail'
import { Link } from 'react-router'
import { PageHeading } from '@/shared/ui/PageHeading'
import { Pill } from '@/shared/ui/Pill'
import { CARD_CLASS, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '@/shared/ui/styles'

/**
 * Vista de detalle de un curso y sus actividades (/student/courses/:courseId).
 */
export default function CourseDetailPage() {
  const {
    isActivityCompleted,
    recordActivity,
    course,
    practiceDestination,
  } = useCourseDetail()

  if (!course) {
    return (
      <section className={`${CARD_CLASS} p-6`}>
        <h1 className="text-2xl font-extrabold">Curso no encontrado</h1>
        <p className="mt-2 text-sm text-slate-600">
          El curso que buscas no está disponible en el catálogo.
        </p>
        <Link to="/student/courses" viewTransition className={`${SECONDARY_BUTTON_CLASS} mt-4`}>
          ← Volver a cursos
        </Link>
      </section>
    )
  }

  return (
    <>
      <Link to="/student/courses" viewTransition className={`${SECONDARY_BUTTON_CLASS} mb-5`}>
        ← Volver a cursos
      </Link>

      <PageHeading label={`${course.level} · ${course.category}`} title={course.name}>
        Explora las actividades y registra lo que has practicado.
      </PageHeading>

      <div className="grid gap-3">
        {course.lessons.map((lesson, index) => {
          const activityKey = `${course.id}:${index}`
          const completed = isActivityCompleted(activityKey)

          return (
            <article
              key={lesson}
              className={`${CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-4`}
            >
              <div>
                <Pill>Actividad {index + 1}</Pill>
                <h2 className="mt-2 font-extrabold">{lesson}</h2>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link to={practiceDestination} viewTransition className={SECONDARY_BUTTON_CLASS}>
                  Explorar práctica
                </Link>
                <button
                  className={PRIMARY_BUTTON_CLASS}
                  disabled={completed}
                  onClick={() => recordActivity(activityKey, lesson)}
                >
                  {completed ? 'Completada' : 'Marcar completada'}
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </>
  )
}
