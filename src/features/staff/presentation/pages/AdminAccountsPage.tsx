import { useAdminAccounts } from '@/features/staff/presentation/hooks/useAdminAccounts'
import { StaffRecordsTable } from '@/features/staff/presentation/components/StaffRecordsTable'
import { PageHeading } from '@/shared/ui/PageHeading'
import {
  CARD_CLASS,
  INPUT_CLASS,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from '@/shared/ui/styles'

/**
 * Gestión de cuentas (profesores y estudiantes) del Administrador (/admin/accounts).
 */
export default function AdminAccountsPage() {
  const {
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
  } = useAdminAccounts()

  return (
    <>
      <PageHeading label="ADMINISTRADOR GLOBAL · DEMOSTRACIÓN" title="Cuentas y Estudiantes">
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
          {showCreateForm ? 'Cerrar formulario' : '+ Crear cuenta de ejemplo'}
        </button>
      </div>

      <div className="mb-4 flex flex-wrap gap-2" aria-label="Filtro de rol">
        {(['Todos', 'Profesor', 'Estudiante'] as const).map((option) => (
          <button
            key={option}
            className={roleFilter === option ? PRIMARY_BUTTON_CLASS : SECONDARY_BUTTON_CLASS}
            aria-pressed={roleFilter === option}
            onClick={() => setRoleFilter(option)}
          >
            {option}
          </button>
        ))}
      </div>

      {showCreateForm ? (
        <form
          className={`${CARD_CLASS} my-4 grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end`}
          onSubmit={handleCreateAccount}
        >
          <label className="grid gap-1 text-sm font-bold">
            Nombre
            <input className={INPUT_CLASS} name="name" maxLength={90} required />
          </label>
          <label className="grid gap-1 text-sm font-bold">
            Rol
            <select name="kind" className={INPUT_CLASS}>
              <option>Estudiante</option>
              <option>Profesor</option>
            </select>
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
            onClick={handleConfirmDeletion}
          >
            Confirmar eliminación
          </button>
        </div>
      ) : null}

      <StaffRecordsTable
        rows={filteredAccounts}
        onToggle={handleToggleRecord}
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
