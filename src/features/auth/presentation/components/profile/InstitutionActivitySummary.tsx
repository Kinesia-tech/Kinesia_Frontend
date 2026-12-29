import { Link } from 'react-router'
import { Pill } from '@/shared/ui/Pill'
import { CARD_CLASS, SECONDARY_BUTTON_CLASS } from '@/shared/ui/styles'
import type { StaffRecord } from '@/features/staff/domain/entities/staffRecord'

interface InstitutionActivitySummaryProps {
  schoolTeachers: StaffRecord[]
  schoolClasses: StaffRecord[]
  activeStudentsCount: number
}

/** Sección de resumen del perfil; recibe sus datos y acciones mediante props. */
export function InstitutionActivitySummary({
  schoolTeachers,
  schoolClasses,
  activeStudentsCount,
}: InstitutionActivitySummaryProps) {
  return (
    <section aria-labelledby="institution-summary-heading" className={`${CARD_CLASS} p-5 sm:p-7`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="institution-summary-heading" className="text-lg font-extrabold text-slate-900">
            Resumen de la institución
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Estado actual de profesores vinculados, clases y estudiantes activos.
          </p>
        </div>
        <Link to="/institution/teachers" viewTransition className={SECONDARY_BUTTON_CLASS}>
          Ver profesores
        </Link>
      </div>

      <dl className="mt-5 grid divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="p-4">
          <dt className="text-xs font-bold text-slate-600">Profesores vinculados</dt>
          <dd className="mt-1 text-2xl font-extrabold text-kin">{schoolTeachers.length}</dd>
        </div>

        <div className="p-4">
          <dt className="text-xs font-bold text-slate-600">Clases activas</dt>
          <dd className="mt-1 text-2xl font-extrabold text-slate-900">{schoolClasses.length}</dd>
        </div>

        <div className="p-4">
          <dt className="text-xs font-bold text-slate-600">Estudiantes activos</dt>
          <dd className="mt-1 text-2xl font-extrabold text-slate-900">{activeStudentsCount}</dd>
        </div>
      </dl>

      {schoolTeachers.length > 0 ? (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {schoolTeachers.map((teacher) => (
            <li
              key={teacher.code}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-slate-900">{teacher.name}</p>
                <p className="mt-0.5 font-mono text-xs text-slate-600">{teacher.code}</p>
              </div>
              <Pill tone={teacher.active ? 'mint' : 'amber'}>
                {teacher.active ? 'Activo' : 'Suspendido'}
              </Pill>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
