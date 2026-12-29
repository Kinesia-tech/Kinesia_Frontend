import { Icon } from '@/shared/ui/Icon'
import { Pill } from '@/shared/ui/Pill'
import { CARD_CLASS, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '@/shared/ui/styles'
import type { AppUser } from '@/features/auth/domain/entities/user'
import type { StaffRecord } from '@/features/staff/domain/entities/staffRecord'

interface TeacherProfileIdentityProps {
  user: AppUser | null
  copiedCode: boolean
  confirmUnlink: boolean
  setConfirmUnlink: (confirm: boolean) => void
  setShowEditDialog: (open: boolean) => void
  teacherCode: string
  displayName: string
  userEmail: string
  linkedSchool: StaffRecord | undefined
  isLinked: boolean
  handleCopyCode: () => Promise<void>
  handleConfirmUnlink: () => void
}

/** Sección de identidad del perfil; recibe sus datos y acciones mediante props. */
export function TeacherProfileIdentity({
  user,
  copiedCode,
  confirmUnlink,
  setConfirmUnlink,
  setShowEditDialog,
  teacherCode,
  displayName,
  userEmail,
  linkedSchool,
  isLinked,
  handleCopyCode,
  handleConfirmUnlink,
}: TeacherProfileIdentityProps) {
  return (
    <section
      aria-labelledby="teacher-identity-heading"
      className={`${CARD_CLASS} overflow-hidden`}
    >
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
              <Icon name="user" size={28} />
            </span>
          )}

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="teacher-identity-heading" className="text-xl font-extrabold text-slate-900">
                {displayName}
              </h2>
              <Pill tone={isLinked ? 'mint' : 'blue'}>
                <span
                  className={`size-1.5 rounded-full ${isLinked ? 'bg-[#087d75]' : 'bg-kin'}`}
                  aria-hidden="true"
                />
                {isLinked ? 'Vinculado' : 'Independiente'}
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
        {/* Código de profesor */}
        <div className="p-5 sm:p-7">
          <h3 className="text-sm font-extrabold text-slate-900">Código de profesor</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            Comparte este código con una institución educativa para que te vinculen como docente.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-[#edf6ff] px-4 py-3">
            <code className="font-mono text-lg font-extrabold tracking-wider text-kin">
              {teacherCode}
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

        {/* Institución vinculada */}
        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-slate-900">Institución asignada</h3>
            {isLinked && linkedSchool ? <Pill>{linkedSchool.code}</Pill> : null}
          </div>

          {isLinked && linkedSchool ? (
            <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-extrabold text-slate-900">{linkedSchool.name}</p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Institución activa · Código{' '}
                    <span className="font-mono">{linkedSchool.code}</span>
                  </p>
                </div>

                {confirmUnlink ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                      onClick={() => setConfirmUnlink(false)}
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-800"
                      onClick={handleConfirmUnlink}
                    >
                      Confirmar salida
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="text-xs font-bold text-slate-600 underline-offset-4 hover:text-red-700 hover:underline"
                    onClick={() => setConfirmUnlink(true)}
                  >
                    Desvincularme
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-600">
              <p className="font-bold text-slate-800">Docente independiente</p>
              <p className="mt-1">
                Actualmente no estás vinculado a ninguna institución. Comparte tu código de
                profesor cuando un colegio desee integrarte a su equipo.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
