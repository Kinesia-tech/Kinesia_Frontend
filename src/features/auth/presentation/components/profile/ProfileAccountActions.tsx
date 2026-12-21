import { CARD_CLASS, SECONDARY_BUTTON_CLASS } from '@/shared/ui/styles'

interface ProfileAccountActionsProps {
  headingId: string
  userEmail: string
  deletionRequested: boolean
  description?: string
  onLogout: () => void
  onRequestDeletion: () => void
}

/**
 * Acciones comunes de las cuentas de estudiante, profesor e institución.
 * Recibe datos y callbacks por props: no necesita saber qué provider o repositorio los gestiona.
 * Compartir esta sección evita mantener tres versiones casi iguales del mismo comportamiento visual.
 */
export function ProfileAccountActions({
  headingId,
  userEmail,
  deletionRequested,
  description = 'Puedes solicitar el borrado de tu cuenta y tus datos personales en cualquier momento.',
  onLogout,
  onRequestDeletion,
}: ProfileAccountActionsProps) {
  return (
    <section aria-labelledby={headingId} className={`${CARD_CLASS} p-5 sm:p-7`}>
      <h2 id={headingId} className="text-lg font-extrabold text-slate-900">
        Acciones de cuenta
      </h2>

      {/* En escritorio, el cierre de sesión ya aparece en la barra lateral. */}
      <div className="mt-4 lg:hidden">
        <button type="button" className={SECONDARY_BUTTON_CLASS} onClick={onLogout}>
          Cerrar sesión
        </button>
      </div>

      <div className="mt-4 border-t border-slate-200 pt-4 lg:border-t-0 lg:pt-0">
        {deletionRequested ? (
          <p
            role="status"
            className="rounded-xl border border-amber-200 bg-[#fff6df] p-3.5 text-sm font-semibold text-[#714b0b]"
          >
            Solicitud de eliminación registrada en esta vista de demostración. Cuando el backend
            esté conectado, recibirás confirmación en {userEmail}.
          </p>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Eliminación de cuenta y datos
              </h3>
              <p className="mt-0.5 text-xs text-slate-600">{description}</p>
            </div>
            <button
              type="button"
              className="text-sm font-bold text-red-800 underline-offset-4 hover:underline"
              onClick={onRequestDeletion}
            >
              Solicitar eliminación de cuenta o datos
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
