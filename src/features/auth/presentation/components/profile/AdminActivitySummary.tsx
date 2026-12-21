import { Link } from 'react-router'
import { CARD_CLASS, SECONDARY_BUTTON_CLASS } from '@/shared/ui/styles'

interface AdminActivitySummaryProps {
  metrics: { activeInstitutions: number; activeUsers: number; suspendedRecords: number }
}

/** Sección de resumen del perfil; recibe sus datos y acciones mediante props. */
export function AdminActivitySummary({
  metrics,
}: AdminActivitySummaryProps) {
  return (
    <section aria-labelledby="admin-summary-heading" className={`${CARD_CLASS} p-5 sm:p-7`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="admin-summary-heading" className="text-lg font-extrabold text-slate-900">
            Resumen de plataforma
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Vista rápida del estado actual de instituciones y cuentas en KINESIA.
          </p>
        </div>
        <Link to="/admin/overview" viewTransition className={SECONDARY_BUTTON_CLASS}>
          Ir al Panel Global
        </Link>
      </div>

      <dl className="mt-5 grid divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="p-4">
          <dt className="text-xs font-bold text-slate-600">Instituciones activas</dt>
          <dd className="mt-1 text-2xl font-extrabold text-kin">{metrics.activeInstitutions}</dd>
        </div>

        <div className="p-4">
          <dt className="text-xs font-bold text-slate-600">Usuarios activos</dt>
          <dd className="mt-1 text-2xl font-extrabold text-slate-900">{metrics.activeUsers}</dd>
        </div>

        <div className="p-4">
          <dt className="text-xs font-bold text-slate-600">Registros suspendidos</dt>
          <dd className="mt-1 text-2xl font-extrabold text-slate-900">
            {metrics.suspendedRecords}
          </dd>
        </div>
      </dl>
    </section>
  )
}
