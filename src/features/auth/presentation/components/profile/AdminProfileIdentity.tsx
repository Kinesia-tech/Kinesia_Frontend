import { Icon } from '@/shared/ui/Icon'
import { Pill } from '@/shared/ui/Pill'
import { CARD_CLASS, SECONDARY_BUTTON_CLASS } from '@/shared/ui/styles'
import type { AppUser } from '@/features/auth/domain/entities/user'

interface AdminProfileIdentityProps {
  user: AppUser | null
  setShowEditDialog: (open: boolean) => void
  displayName: string
  userEmail: string
}

/** Sección de identidad del perfil; recibe sus datos y acciones mediante props. */
export function AdminProfileIdentity({
  user,
  setShowEditDialog,
  displayName,
  userEmail,
}: AdminProfileIdentityProps) {
  return (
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
  )
}
