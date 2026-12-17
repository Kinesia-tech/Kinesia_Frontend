import { CARD_CLASS } from '@/presentation/components/ui/styles'

export interface MetricItem {
  title: string
  value: string | number
}

interface StaffMetricsGridProps {
  values: readonly MetricItem[]
}

/**
 * Grilla de 3 métricas clave para los paneles de Profesor, Institución y Administrador.
 */
export function StaffMetricsGrid({ values }: StaffMetricsGridProps) {
  return (
    <div className="mb-5 grid gap-3 sm:grid-cols-3">
      {values.map((item) => (
        <article key={item.title} className={`${CARD_CLASS} p-4`}>
          <p className="text-sm font-bold text-slate-600">{item.title}</p>
          <p className="mt-2 text-2xl font-extrabold text-kin">{item.value}</p>
        </article>
      ))}
    </div>
  )
}
