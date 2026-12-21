import { Link } from 'react-router'
import { ProgressBar } from '@/shared/ui/ProgressBar'
import { CARD_CLASS } from '@/shared/ui/styles'
import type {
  LevelProgressSummary,
  QuickProgressMetrics,
} from '@/features/learning/domain/services/progressCalculator'

interface StudentProgressSummaryProps {
  overallPercentage: number
  levelProgress: LevelProgressSummary[]
  quickMetrics: QuickProgressMetrics
}

/** Sección de resumen del perfil; recibe sus datos y acciones mediante props. */
export function StudentProgressSummary({
  overallPercentage,
  levelProgress,
  quickMetrics,
}: StudentProgressSummaryProps) {
  return (
    <section aria-labelledby="profile-progress-heading" className={`${CARD_CLASS} p-5 sm:p-7`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 id="profile-progress-heading" className="text-lg font-extrabold text-slate-900">
            Resumen de progreso
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Avance estimado sobre el recorrido de ~100 palabras en LSC.
          </p>
        </div>
        <span className="text-2xl font-extrabold text-kin">{overallPercentage}%</span>
      </div>

      <div className="mt-4">
        <ProgressBar value={overallPercentage} label="Porcentaje general de aprendizaje" />
      </div>

      {/* Avance por nivel: Básico, Intermedio, Avanzado */}
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {levelProgress.map((level) => (
          <div
            key={level.label}
            className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
          >
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="font-extrabold text-slate-900">{level.label}</span>
              <span className="font-bold text-kin">{level.percentage}%</span>
            </div>
            <div className="mt-2">
              <ProgressBar value={level.percentage} label={`Avance nivel ${level.label}`} />
            </div>
            <p className="mt-2 text-xs text-slate-600">
              {level.completedLessons}/{level.totalLessons} actividades · ~{level.estimatedWords}{' '}
              palabras
            </p>
          </div>
        ))}
      </div>

      {/* Métricas rápidas */}
      <dl className="mt-6 grid divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="p-4">
          <dt className="text-xs font-bold text-slate-600">Señas y actividades practicadas</dt>
          <dd className="mt-1 text-xl font-extrabold text-slate-900">
            {quickMetrics.practicedSignsCount}
          </dd>
        </div>

        <div className="p-4">
          <dt className="text-xs font-bold text-slate-600">Racha activa</dt>
          <dd className="mt-1 text-xl font-extrabold text-slate-900">
            {quickMetrics.streakDays > 0
              ? `${quickMetrics.streakDays} ${quickMetrics.streakDays === 1 ? 'día' : 'días'}`
              : 'Sin iniciar'}
          </dd>
        </div>

        <div className="p-4">
          <dt className="text-xs font-bold text-slate-600">Último juego realizado</dt>
          <dd className="mt-1 text-sm font-extrabold text-slate-900">
            {quickMetrics.lastGameTitle ? (
              quickMetrics.lastGameTitle
            ) : (
              <Link
                to="/student/games"
                viewTransition
                className="inline-flex items-center gap-1 text-kin underline-offset-4 hover:underline"
              >
                Aún sin juegos · Ir a jugar
              </Link>
            )}
          </dd>
        </div>
      </dl>
    </section>
  )
}
