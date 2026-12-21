import { Icon } from '@/shared/ui/Icon'
import { Pill } from '@/shared/ui/Pill'
import { CARD_CLASS, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '@/shared/ui/styles'
import type { AppUser } from '@/features/auth/domain/entities/user'

interface InstitutionProfileIdentityProps {
  user: AppUser | null
  copiedCode: boolean
  setShowEditDialog: (open: boolean) => void
  userEmail: string
  institutionName: string
  isSchoolActive: boolean
  resolvedCode: string
  handleCopyCode: () => Promise<void>
}

/** Sección de identidad del perfil; recibe sus datos y acciones mediante props. */
export function InstitutionProfileIdentity({
  user,
  copiedCode,
  setShowEditDialog,
  userEmail,
  institutionName,
  isSchoolActive,
  resolvedCode,
  handleCopyCode,
}: InstitutionProfileIdentityProps) {
  return (
    <section
      aria-labelledby="institution-identity-heading"
      className={`${CARD_CLASS} overflow-hidden`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-[#f4f9ff] px-5 py-5 sm:px-7">
        <div className="flex items-center gap-4">
          {user?.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={`Logo de ${institutionName}`}
              className="size-16 shrink-0 rounded-full border-2 border-white object-cover shadow-sm"
            />
          ) : (
            <span className="grid size-16 shrink-0 place-items-center rounded-full border-2 border-white bg-[#def6f2] text-[#135b55] shadow-sm">
              <Icon name="community" size={28} />
            </span>
          )}

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="institution-identity-heading"
                className="text-xl font-extrabold text-slate-900"
              >
                {institutionName}
              </h2>
              <Pill tone={isSchoolActive ? 'mint' : 'amber'}>
                <span
                  className={`size-1.5 rounded-full ${isSchoolActive ? 'bg-[#087d75]' : 'bg-[#714b0b]'}`}
                  aria-hidden="true"
                />
                {isSchoolActive ? 'Activa' : 'Suspendida'}
              </Pill>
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

      <div className="grid divide-y divide-slate-200 md:grid-cols-[1fr_1.15fr] md:divide-x md:divide-y-0">
        {/* Código institucional */}
        <div className="p-5 sm:p-7">
          <h3 className="text-sm font-extrabold text-slate-900">Código institucional</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            Identificador único de tu institución en KINESIA para gestión académica y soporte.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-[#edf6ff] px-4 py-3">
            <code className="font-mono text-lg font-extrabold tracking-wider text-kin">
              {resolvedCode}
            </code>
            <button type="button" className={PRIMARY_BUTTON_CLASS} onClick={handleCopyCode}>
              {copiedCode ? (
                <>
                  <Icon name="check" size={16} />
                  Copiado
                </>
              ) : (
                'Copiar código'
              )}
            </button>
          </div>
        </div>

        {/* Nombre oficial bloqueado */}
        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-slate-900">Nombre oficial del colegio</h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
              <Icon name="lock" size={13} />
              Solo lectura
            </span>
          </div>

          <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="font-extrabold text-slate-900">{institutionName}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Por seguridad institucional, el nombre del colegio no puede cambiarse desde este
              perfil. Si requieres una corrección, solicítala al administrador global.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
