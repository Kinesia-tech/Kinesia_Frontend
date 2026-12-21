import { useState, type FormEvent } from 'react'
import { useStaff } from '@/features/staff/application/state/staffContext'
import type { StaffRecord, StaffRecordKind } from '@/features/staff/domain/entities/staffRecord'

/**
 * Prepara filtros y acciones de creación, suspensión y eliminación de cuentas de demostración.
 * El registro pendiente de eliminación se conserva aparte para pedir confirmación antes de modificar los datos.
 */
export function useAdminAccounts() {
  const { records, createRecord, toggleRecordStatus, deleteRecord } = useStaff()
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<'Todos' | 'Profesor' | 'Estudiante'>('Todos')
  const [statusFilter, setStatusFilter] = useState('Todos')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [pendingDeletion, setPendingDeletion] = useState<StaffRecord | null>(null)
  const [statusMessage, setStatusMessage] = useState('')

  const normalizedQuery = query.trim().toLocaleLowerCase()
  const filteredAccounts = records.filter(
    (row) =>
      (row.kind === 'Estudiante' || row.kind === 'Profesor') &&
      (roleFilter === 'Todos' || row.kind === roleFilter) &&
      (statusFilter === 'Todos' || row.active === (statusFilter === 'Activo')) &&
      `${row.name} ${row.code}`.toLocaleLowerCase().includes(normalizedQuery),
  )

  function handleCreateAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name') ?? '')
    const kind = (formData.get('kind') || 'Estudiante') as StaffRecordKind

    const result = createRecord({ name, kind })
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
    roleFilter,
    setRoleFilter,
    statusFilter,
    setStatusFilter,
    showCreateForm,
    setShowCreateForm,
    pendingDeletion,
    setPendingDeletion,
    statusMessage,
    filteredAccounts,
    handleCreateAccount,
  }
}
