import { Link } from 'react-router'
import { Pill } from '@/shared/ui/Pill'
import { CARD_CLASS, SECONDARY_BUTTON_CLASS } from '@/shared/ui/styles'
import type { StaffRecord } from '@/features/staff/domain/entities/staffRecord'

interface TeacherActivitySummaryProps {
  activeCourses: StaffRecord[]
  teachingStudents: StaffRecord[]
  averageProgress: string
}

/** Sección de resumen del perfil; recibe sus datos y acciones mediante props. */
export function TeacherActivitySummary({
  activeCourses,
  teachingStudents,
  averageProgress,
}: TeacherActivitySummaryProps) {
  return (
    <section aria-labelledby="teacher-summary-heading" className={`${CARD_CLASS} p-5 sm:p-7`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="teacher-summary-heading" className="text-lg font-extrabold text-slate-900">
            Resumen de actividad docente
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Estado general de tus salas y del grupo de estudiantes inscritos.
          </p>
        </div>
        <Link to="/teacher/courses" viewTransition className={SECONDARY_BUTTON_CLASS}>
          Ver mis salas
        </Link>
      </div>

      <dl className="mt-5 grid divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="p-4">
          <dt className="text-xs font-bold text-slate-600">Salas activas</dt>
          <dd className="mt-1 text-2xl font-extrabold text-kin">{activeCourses.length}</dd>
        </div>

        <div className="p-4">
          <dt className="text-xs font-bold text-slate-600">Estudiantes inscritos</dt>
          <dd className="mt-1 text-2xl font-extrabold text-slate-900">
            {teachingStudents.length}
          </dd>
        </div>

        <div className="p-4">
          <dt className="text-xs font-bold text-slate-600">Progreso promedio</dt>
          <dd className="mt-1 text-2xl font-extrabold text-slate-900">{averageProgress}</dd>
        </div>
      </dl>

      {activeCourses.length > 0 ? (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {activeCourses.map((course) => (
            <li
              key={course.code}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-slate-900">{course.name}</p>
                <p className="mt-0.5 font-mono text-xs text-slate-600">{course.code}</p>
              </div>
              <Pill tone="blue">{course.students?.length ?? 0} est.</Pill>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
