import { useState, type FormEvent } from 'react'
import { useStaff } from '@/features/staff/application/state/staffContext'
import type { StaffRecord } from '@/features/staff/domain/entities/staffRecord'

/**
 * Prepara la lista filtrada de instituciones y sus acciones de gestión.
 * Los mensajes y la confirmación de borrado son estado de esta pantalla, no del repositorio.
 */
export function useAdminInstitutions() {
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

  function handleConfirmDeletion() {
    if (!pendingDeletion) {
      return
    }
    setStatusMessage(deleteRecord(pendingDeletion.code))
    setPendingDeletion(null)
  }

  function handleToggleRecord(record: StaffRecord) {
    setStatusMessage(toggleRecordStatus(record.code))
  }

  return {
    handleToggleRecord,
    handleConfirmDeletion,
    query,
    setQuery,
    statusFilter,
    setStatusFilter,
    showCreateForm,
    setShowCreateForm,
    pendingDeletion,
    setPendingDeletion,
    statusMessage,
    filteredInstitutions,
    handleCreateInstitution,
  }
}
