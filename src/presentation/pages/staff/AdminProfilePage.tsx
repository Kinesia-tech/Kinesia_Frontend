import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '@/application/state/authContext'
import { useStaff } from '@/application/state/staffContext'
import { EditProfileDialog } from '@/presentation/components/common/EditProfileDialog'
import { Icon } from '@/presentation/components/ui/Icon'
import { PageHeading } from '@/presentation/components/ui/PageHeading'
import { Pill } from '@/presentation/components/ui/Pill'
import { CARD_CLASS, SECONDARY_BUTTON_CLASS } from '@/presentation/components/ui/styles'

/**
 * Vista de Perfil del Administrador global (/admin/profile).
 * Permite editar foto, nombre y apellido; no incluye vinculación ni autoeliminación por seguridad.
 */
export function AdminProfilePage() {
  const { user, logout, updateProfile } = useAuth()
  const { records } = useStaff()
  const navigate = useNavigate()

  const [showEditDialog, setShowEditDialog] = useState(false)
  const [statusNotice, setStatusNotice] = useState('')

  const displayName = user?.name ?? 'Administrador KINESIA'
  const userEmail = user?.email ?? 'admin@demo.kinesia.co'
  const isDemo = user?.isDemo ?? true

  const metrics = useMemo(() => {
    const activeInstitutions = records.filter(
      (row) => row.kind === 'Institución' && row.active,
    ).length
    const activeUsers = records.filter(
      (row) => (row.kind === 'Profesor' || row.kind === 'Estudiante') && row.active,
    ).length
    const suspendedRecords = records.filter((row) => !row.active).length

    return { activeInstitutions, activeUsers, suspendedRecords }
  }, [records])

  function handleLogout() {
    logout()
    navigate(isDemo ? '/demo' : '/login', { viewTransition: true })
  }

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeading label="TU CUENTA · ADMINISTRACIÓN" title="Mi perfil">
        Consulta tu identidad administrativa y el estado general de la plataforma KINESIA.
      </PageHeading>

      {/* BLOQUE 1: Identidad administrativa */}
      <section aria-labelledby="admin-identity-heading" className={`${CARD_CLASS} overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-[#f4f9ff] px-5 py-5 sm:px-7">
          <div className="flex items-center gap-4">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={`Foto de perfil de ${displayName}`}
                className="size-16 shrink-0 rounded-full border-2 border-white object-cover shadow-sm"
              />
            ) : (
              <span className="grid size-16 shrink-0 place-items-center rounded-full border-2 border-white bg-[#def6f2] text-[#135b55] shadow-sm">
                <Icon name="lock" size={26} />
              </span>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="admin-identity-heading" className="text-xl font-extrabold text-slate-900">
                  {displayName}
                </h2>
                <Pill tone="blue">Administrador global</Pill>
              </div>
              <p className="mt-1 text-sm text-slate-600">{userEmail}</p>
            </div>
          </div>

          <button
            type="button"
            className={SECONDARY_BUTTON_CLASS}
            onClick={() => setShowEditDialog(true)}
          >
            Editar perfil
          </button>
        </div>

        <div className="p-5 sm:p-7">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-xs font-bold text-slate-600">Alcance de permisos</p>
            <p className="mt-1 text-sm font-extrabold text-slate-900">
              Gestión global de instituciones, profesores y estudiantes
            </p>
          </div>
        </div>
      </section>

      {/* BLOQUE 2: Resumen rápido de plataforma */}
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

      {/* BLOQUE 3: Seguridad de cuenta administrativa */}
      <section aria-labelledby="admin-security-heading" className={`${CARD_CLASS} p-5 sm:p-7`}>
        <h2 id="admin-security-heading" className="text-lg font-extrabold text-slate-900">
          Seguridad de la cuenta
        </h2>

        <div className="mt-4 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm text-slate-600">
          <span className="mt-0.5 shrink-0 text-kin">
            <Icon name="lock" size={18} />
          </span>
          <p className="leading-relaxed">
            <strong className="text-slate-900">Cuenta administrativa protegida:</strong> por
            seguridad de la plataforma, un administrador global no puede eliminar su propia cuenta
            desde este perfil.
          </p>
        </div>

        {/* En escritorio (lg+) ya aparece "Cerrar sesión" en la barra lateral */}
        <div className="mt-4 lg:hidden">
          <button type="button" className={SECONDARY_BUTTON_CLASS} onClick={handleLogout}>
            Cerrar sesión
          </button>
        </div>
      </section>

      {statusNotice ? (
        <div role="status" className="text-sm font-bold text-kin">
          {statusNotice}
        </div>
      ) : null}

      {showEditDialog ? (
        <EditProfileDialog
          currentName={displayName}
          currentAvatarUrl={user?.avatarUrl}
          onSave={(payload) => {
            updateProfile(payload)
            setShowEditDialog(false)
            setStatusNotice('Perfil administrativo actualizado correctamente.')
          }}
          onClose={() => setShowEditDialog(false)}
        />
      ) : null}
    </div>
  )
}
