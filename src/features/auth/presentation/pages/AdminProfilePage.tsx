import {
  AdminProfileIdentity,
} from '@/features/auth/presentation/components/profile/AdminProfileIdentity'
import {
  AdminActivitySummary,
} from '@/features/auth/presentation/components/profile/AdminActivitySummary'
import { useAdminProfile } from '@/features/auth/presentation/hooks/useAdminProfile'
import { EditProfileDialog } from '@/features/auth/presentation/components/EditProfileDialog'
import { Icon } from '@/shared/ui/Icon'
import { PageHeading } from '@/shared/ui/PageHeading'
import { CARD_CLASS, SECONDARY_BUTTON_CLASS } from '@/shared/ui/styles'

/**
 * Vista de Perfil del Administrador global (/admin/profile).
 * Permite editar foto, nombre y apellido; no incluye vinculación ni autoeliminación por seguridad.
 */
export default function AdminProfilePage() {
  const {
    user,
    handleSaveProfile,
    showEditDialog,
    setShowEditDialog,
    statusNotice,
    displayName,
    userEmail,
    metrics,
    handleLogout,
  } = useAdminProfile()

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeading label="TU CUENTA · ADMINISTRACIÓN" title="Mi perfil">
        Consulta tu identidad administrativa y el estado general de la plataforma KINESIA.
      </PageHeading>

      {/* BLOQUE 1: Identidad administrativa */}
      <AdminProfileIdentity
        user={user}
        setShowEditDialog={setShowEditDialog}
        displayName={displayName}
        userEmail={userEmail}
      />

      {/* BLOQUE 2: Resumen rápido de plataforma */}
      <AdminActivitySummary
        metrics={metrics}
      />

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
          onSave={handleSaveProfile}
          onClose={() => setShowEditDialog(false)}
        />
      ) : null}
    </div>
  )
}
