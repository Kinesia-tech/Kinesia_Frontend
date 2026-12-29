import { useDialog } from '@/shared/hooks/useDialog'
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '@/shared/ui/styles'

interface AccountDeletionDialogProps {
  userEmail: string
  onConfirm: () => void
  onClose: () => void
}

/**
 * Ventana modal para confirmar la solicitud de eliminación de cuenta y datos personales.
 * Comparte el mismo diseño limpio que los modales legales de KINESIA.
 */
export function AccountDeletionDialog({
  userEmail,
  onConfirm,
  onClose,
}: AccountDeletionDialogProps) {
  // Este componente abre el diálogo; onClose avisa al padre para que deje de renderizarlo.
  // La confirmación también se delega: aquí se muestra la pregunta, no se modifica el repositorio.
  const dialogRef = useDialog()

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-account-dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="m-auto w-[min(92vw,560px)] rounded-2xl border border-slate-200 bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-slate-950/55"
    >
      <div className="border-b border-slate-200 px-6 py-5">
        <p className="text-xs font-extrabold tracking-wide text-red-800">ACCIONES DE CUENTA</p>
        <h2 id="delete-account-dialog-title" className="mt-1 text-xl font-extrabold">
          Solicitar eliminación de cuenta o datos
        </h2>
      </div>

      <div className="space-y-3 px-6 py-5 text-sm leading-relaxed text-slate-600">
        <p>
          Al confirmar, se registrará una solicitud para eliminar tu cuenta y los datos personales
          asociados a <strong className="text-slate-900">{userEmail}</strong>.
        </p>
        <p>
          Esta acción no puede deshacerse una vez procesada por el sistema. Si solo deseas dejar una
          clase, puedes usar la opción <strong>Salir de la clase</strong> sin eliminar tu cuenta.
        </p>
      </div>

      <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 px-6 py-4">
        <button autoFocus type="button" className={SECONDARY_BUTTON_CLASS} onClick={onClose}>
          Cancelar
        </button>
        <button
          type="button"
          className={`${PRIMARY_BUTTON_CLASS} !bg-red-800 hover:!bg-red-900`}
          onClick={onConfirm}
        >
          Confirmar solicitud
        </button>
      </div>
    </dialog>
  )
}
