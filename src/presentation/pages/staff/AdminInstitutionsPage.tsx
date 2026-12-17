import { useState, type FormEvent } from 'react'
import { useStaff } from '@/application/state/staffContext'
import type { StaffRecord } from '@/domain/entities/staffRecord'
import { StaffRecordsTable } from '@/presentation/components/common/StaffRecordsTable'
import { PageHeading } from '@/presentation/components/ui/PageHeading'
import {
  CARD_CLASS,
  INPUT_CLASS,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from '@/presentation/components/ui/styles'

/**
 * Gestión de colegios e instituciones del Administrador (/admin/institutions).
 */
export function AdminInstitutionsPage() {
  const { records, createRecord, toggleRecordStatus, deleteRecord } = useStaff()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('Todos')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [pendingDeletion, setPendingDeletion] = useState<StaffRecord | null>(null)
  const [statusMessage, setStatusMessage] = useState('')

  const normalizedQuery = query.trim().toLocaleLowerCase()
  const filteredInstitutions = records.filter(
    (row) =>
      row.kind === 'Institución' &&
      (statusFilter === 'Todos' || row.active === (statusFilter === 'Activo')) &&
      `${row.name} ${row.code}`.toLocaleLowerCase().includes(normalizedQuery),
  )

  function handleCreateInstitution(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget).get('name') ?? '')
    const result = createRecord({ name, kind: 'Institución' })
    setStatusMessage(result.message)
    if (result.ok) {
      setShowCreateForm(false)
      event.currentTarget.reset()
    }
  }

  return (
    <>
      <PageHeading label="ADMINISTRADOR GLOBAL · DEMOSTRACIÓN" title="Colegios e Instituciones">
        Datos de ejemplo. Los cambios de esta vista no modifican registros reales.
      </PageHeading>

      <div className="my-4 flex flex-wrap items-end gap-3">
        <label className="grid min-w-0 flex-1 gap-1 text-sm font-bold">
          Buscar por nombre o código
          <input
            className={INPUT_CLASS}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>

        <label className="grid gap-1 text-sm font-bold">
          Estado
          <select
            className={INPUT_CLASS}
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            {(['Todos', 'Activo', 'Suspendido'] as const).map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>

        <button className={PRIMARY_BUTTON_CLASS} onClick={() => setShowCreateForm((open) => !open)}>
          {showCreateForm ? 'Cerrar formulario' : '+ Crear institución'}
        </button>
      </div>

      {showCreateForm ? (
        <form
          className={`${CARD_CLASS} my-4 grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end`}
          onSubmit={handleCreateInstitution}
        >
          <label className="grid gap-1 text-sm font-bold">
            Nombre
            <input className={INPUT_CLASS} name="name" maxLength={90} required />
          </label>
          <button className={PRIMARY_BUTTON_CLASS}>Guardar en la demo</button>
        </form>
      ) : null}

      {pendingDeletion ? (
        <div className="my-4 flex flex-wrap items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-bold">
            ¿Eliminar «{pendingDeletion.name}» de la demostración?
          </p>
          <button className={SECONDARY_BUTTON_CLASS} onClick={() => setPendingDeletion(null)}>
            Cancelar
          </button>
          <button
            className={`${PRIMARY_BUTTON_CLASS} !bg-red-800`}
            onClick={() => {
              setStatusMessage(deleteRecord(pendingDeletion.code))
              setPendingDeletion(null)
            }}
          >
            Confirmar eliminación
          </button>
        </div>
      ) : null}

      <StaffRecordsTable
        rows={filteredInstitutions}
        onToggle={(row) => setStatusMessage(toggleRecordStatus(row.code))}
        onRemove={setPendingDeletion}
      />

      {statusMessage ? (
        <p role="status" className="mt-4 text-sm font-bold text-kin">
          {statusMessage}
        </p>
      ) : null}
    </>
  )
}
