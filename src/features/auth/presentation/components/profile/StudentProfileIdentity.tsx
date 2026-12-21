import { Icon } from '@/shared/ui/Icon'
import { Pill } from '@/shared/ui/Pill'
import { CARD_CLASS, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '@/shared/ui/styles'
import type { AppUser } from '@/features/auth/domain/entities/user'
import type { EnrolledClassView } from '@/features/auth/presentation/types/profile'

interface StudentProfileIdentityProps {
  user: AppUser | null
  copiedCode: boolean
  confirmLeaveCode: string | null
  setConfirmLeaveCode: (code: string | null) => void
  setShowEditDialog: (open: boolean) => void
  displayName: string
  userEmail: string
  userCode: string
  enrolledClasses: EnrolledClassView[]
  isLinked: boolean
  primaryInstitution: string | null
  handleCopyCode: () => Promise<void>
  handleConfirmLeaveClass: (code: string) => void
}

/** Sección de identidad del perfil; recibe sus datos y acciones mediante props. */
export function StudentProfileIdentity({
  user,
  copiedCode,
  confirmLeaveCode,
  setConfirmLeaveCode,
  setShowEditDialog,
  displayName,
  userEmail,
  userCode,
  enrolledClasses,
  isLinked,
  primaryInstitution,
  handleCopyCode,
  handleConfirmLeaveClass,
}: StudentProfileIdentityProps) {
  // En onClick pasamos una función que espera al clic: llamar al setter al renderizar abriría el diálogo de inmediato.
  return (
    <section
      aria-labelledby="profile-identity-heading"
      className={`${CARD_CLASS} overflow-hidden`}
    >
      {/* Cabecera de identidad */}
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
              <h2 id="profile-identity-heading" className="text-xl font-extrabold text-slate-900">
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

      {/* Código de estudiante + Institución y clases */}
      <div className="grid divide-y divide-slate-200 md:grid-cols-[1fr_1.15fr] md:divide-x md:divide-y-0">
        {/* Código de estudiante */}
        <div className="p-5 sm:p-7">
          <h3 className="text-sm font-extrabold text-slate-900">Código de estudiante</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            Comparte este código con tu profesor o institución para que te vinculen a una clase.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-[#edf6ff] px-4 py-3">
            <code className="font-mono text-lg font-extrabold tracking-wider text-kin">
              {userCode}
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

        {/* Institución y clases actuales */}
        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-slate-900">Institución y clases</h3>
            {primaryInstitution ? <Pill>{primaryInstitution}</Pill> : null}
          </div>

          {isLinked ? (
            <ul className="mt-3 space-y-3">
              {enrolledClasses.map((item) => (
                <li
                  key={item.courseCode}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-extrabold text-slate-900">{item.courseName}</p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {item.schoolName} · Prof. {item.teacherName} ·{' '}
                        <span className="font-mono">{item.courseCode}</span>
                      </p>
                    </div>

                    {confirmLeaveCode === item.courseCode ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                          onClick={() => setConfirmLeaveCode(null)}
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-800"
                          onClick={() => handleConfirmLeaveClass(item.courseCode)}
                        >
                          Confirmar salida
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="text-xs font-bold text-slate-600 underline-offset-4 hover:text-red-700 hover:underline"
                        onClick={() => setConfirmLeaveCode(item.courseCode)}
                      >
                        Salir de la clase
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-600">
              <p className="font-bold text-slate-800">Modalidad independiente</p>
              <p className="mt-1">
                Actualmente no estás vinculado a ningún colegio ni clase. Puedes avanzar a tu
                ritmo y compartir tu código cuando desees unirte a un grupo.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
