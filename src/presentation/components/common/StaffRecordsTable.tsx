import type { StaffRecord } from '@/domain/entities/staffRecord'
import { Pill } from '@/presentation/components/ui/Pill'
import { CARD_CLASS, SECONDARY_BUTTON_CLASS } from '@/presentation/components/ui/styles'

interface StaffRecordsTableProps {
  rows: readonly StaffRecord[]
  roster?: boolean
  onToggle?: (row: StaffRecord) => void
  onRemove?: (row: StaffRecord) => void
}

/**
 * Tabla responsiva para listar estudiantes, profesores o instituciones en los paneles de gestión.
 */
export function StaffRecordsTable({
  rows,
  roster = false,
  onToggle,
  onRemove,
}: StaffRecordsTableProps) {
  if (rows.length === 0) {
    return (
      <p className={`${CARD_CLASS} p-5 text-sm text-slate-600`}>
        No hay registros para mostrar.
      </p>
    )
  }

  const showLastColumn = Boolean(roster || onToggle || onRemove)

  return (
    <div className={`${CARD_CLASS} overflow-x-auto`}>
      <table className="w-full min-w-[550px] text-left text-sm">
        <thead className="bg-slate-50 text-slate-700">
          <tr>
            <th scope="col" className="px-4 py-3">
              Nombre
            </th>
            <th scope="col" className="px-4 py-3">
              Código
            </th>
            <th scope="col" className="px-4 py-3">
              {roster ? 'Progreso' : 'Estado'}
            </th>
            {showLastColumn ? (
              <th scope="col" className="px-4 py-3">
                {roster ? 'Última práctica' : 'Acciones'}
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {rows.map((row) => (
            <tr key={row.code}>
              <th scope="row" className="px-4 py-3">
                <span className="block font-extrabold">{row.name}</span>
                <span className="font-normal text-slate-600">{row.kind}</span>
              </th>
              <td className="px-4 py-3 font-mono">{row.code}</td>
              <td className="px-4 py-3">
                {roster ? (
                  <div className="flex items-center gap-2">
                    <progress
                      value={row.progress ?? 0}
                      max={100}
                      aria-label={`Progreso de ${row.name}`}
                      className="w-16 accent-[#087d75]"
                    />
                    {row.progress ?? 0}%
                  </div>
                ) : (
                  <Pill tone={row.active ? 'mint' : 'amber'}>
                    {row.active ? 'Activo' : 'Suspendido'}
                  </Pill>
                )}
              </td>
              {roster ? (
                <td className="px-4 py-3">
                  {row.lastPractice === undefined
                    ? 'Sin práctica'
                    : `Hace ${row.lastPractice} ${row.lastPractice === 1 ? 'día' : 'días'}`}
                </td>
              ) : onToggle || onRemove ? (
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    {onToggle ? (
                      <button
                        className={SECONDARY_BUTTON_CLASS}
                        aria-label={`${row.active ? 'Suspender' : 'Reactivar'} a ${row.name}`}
                        onClick={() => onToggle(row)}
                      >
                        {row.active ? 'Suspender' : 'Reactivar'}
                      </button>
                    ) : null}
                    {onRemove ? (
                      <button
                        className={`${SECONDARY_BUTTON_CLASS} !text-red-800`}
                        aria-label={`Eliminar a ${row.name}`}
                        onClick={() => onRemove(row)}
                      >
                        Eliminar
                      </button>
                    ) : null}
                  </div>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
