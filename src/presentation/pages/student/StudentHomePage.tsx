import { Link } from 'react-router'
import { useAuth } from '@/application/state/authContext'
import { useProgress } from '@/application/state/progressContext'
import { KINESIA_COURSES } from '@/domain/entities/course'
import { CourseCard } from '@/presentation/components/common/CourseCard'
import { Icon } from '@/presentation/components/ui/Icon'
import { KinoIllustration } from '@/presentation/components/ui/KinoIllustration'
import { PageHeading } from '@/presentation/components/ui/PageHeading'
import { Pill } from '@/presentation/components/ui/Pill'
import { ProgressBar } from '@/presentation/components/ui/ProgressBar'
import {
  CARD_CLASS,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from '@/presentation/components/ui/styles'

/**
 * Pantalla principal del espacio Estudiante (/student).
 */
export function StudentHomePage() {
  const { user } = useAuth()
  const { completedLessons, totalLessons, overallPercentage, getCourseCompletedCount } =
    useProgress()

  const firstName = (user?.name ?? 'Alex Rivera').split(' ')[0]
  const isDemo = user?.isDemo ?? true

  return (
    <>
      <PageHeading
        label={isDemo ? 'DEMO ESTUDIANTE' : 'ESPACIO ESTUDIANTE'}
        title={`¡Hola, ${firstName}!`}
      >
        Cada intento cuenta. Continúa tu recorrido en Lengua de Señas Colombiana.
      </PageHeading>

      {/* Tarjeta destacada de rutina visual con Kino */}
      <section className="relative isolate grid overflow-hidden rounded-2xl border border-blue-100 bg-[#eaf5ff] p-5 sm:grid-cols-[1.3fr_.7fr] sm:p-7">
        <div>
          <Pill tone="mint">RUTINA VISUAL</Pill>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight">Practica con Kino</h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
            Explora la letra K, prepara tu cámara y ensaya sin presión.
          </p>
          <Link to="/student/camera/K" viewTransition className={`${PRIMARY_BUTTON_CLASS} mt-4`}>
            Ir a la práctica <Icon name="arrow" size={16} />
          </Link>
        </div>

        <KinoIllustration className="mt-5 w-36 justify-self-center sm:my-0 sm:w-48" />
      </section>

      {/* Resumen del progreso global */}
      <section className={`${CARD_CLASS} my-5 p-5`}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold">Tu progreso</h2>
          <span className="text-sm font-bold text-kin">
            {overallPercentage}% · {completedLessons}/{totalLessons} actividades
          </span>
        </div>
        <ProgressBar value={overallPercentage} label="Progreso total de cursos" />
        <p className="mt-2 text-sm text-slate-600">Actividades completadas en esta sesión.</p>
      </section>

      {/* Primeros 3 cursos recomendados */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-extrabold">Tu ruta de aprendizaje</h2>
        <Link to="/student/courses" viewTransition className={SECONDARY_BUTTON_CLASS}>
          Ver cursos
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {KINESIA_COURSES.slice(0, 3).map((course) => (
          <CourseCard
            key={course.id}
            course={course}
            completedCount={getCourseCompletedCount(course)}
          />
        ))}
      </div>
    </>
  )
}
