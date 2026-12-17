import { Link } from 'react-router'
import type { Course } from '@/domain/entities/course'
import { Icon } from '@/presentation/components/ui/Icon'
import { Pill } from '@/presentation/components/ui/Pill'
import { ProgressBar } from '@/presentation/components/ui/ProgressBar'
import { CARD_CLASS, SECONDARY_BUTTON_CLASS } from '@/presentation/components/ui/styles'

interface CourseCardProps {
  course: Course
  completedCount: number
}

/**
 * Tarjeta visual de un curso con indicador de nivel, progreso y enlace al detalle.
 */
export function CourseCard({ course, completedCount }: CourseCardProps) {
  const progressPercentage = (completedCount / course.lessons.length) * 100

  return (
    <article className={`${CARD_CLASS} flex flex-col p-5`}>
      <div className="flex items-center justify-between gap-2">
        <span className="grid size-11 place-items-center rounded-xl bg-blue-50 text-kin">
          <Icon name={course.icon} />
        </span>
        <Pill tone={course.tone}>{course.level}</Pill>
      </div>

      <h3 className="mt-4 text-lg font-extrabold">{course.name}</h3>
      <p className="mb-4 mt-1 text-sm text-slate-600">
        {course.category} · {completedCount}/{course.lessons.length} actividades
      </p>

      <ProgressBar value={progressPercentage} label={`Progreso: ${course.name}`} />

      <Link
        to={`/student/courses/${course.id}`}
        viewTransition
        className={`${SECONDARY_BUTTON_CLASS} mt-4 w-full`}
      >
        {completedCount > 0 ? 'Continuar curso' : 'Ver curso'}
        <Icon name="arrow" size={16} />
      </Link>
    </article>
  )
}
