import { useEffect, useRef } from 'react'
import { SECONDARY_BUTTON_CLASS } from '@/presentation/components/ui/styles'

export type LegalDocumentType = 'privacy' | 'terms'

interface LegalInfoDialogProps {
  documentType: LegalDocumentType
  onClose: () => void
}

/**
 * Diálogo modal accesible para consultar la Política de Privacidad o los Términos de KINESIA
 * sin abandonar la vista de perfil.
 */
export function LegalInfoDialog({ documentType, onClose }: LegalInfoDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && typeof dialog.showModal === 'function' && !dialog.open) {
      dialog.showModal()
    }
  }, [])

  const isPrivacy = documentType === 'privacy'

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="legal-dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="m-auto w-[min(92vw,560px)] rounded-2xl border border-slate-200 bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-slate-950/55"
    >
      <div className="border-b border-slate-200 px-6 py-5">
        <p className="text-xs font-extrabold tracking-wide text-kin">
          {isPrivacy ? 'PRIVACIDAD Y DATOS' : 'CONDICIONES DE USO'}
        </p>
        <h2 id="legal-dialog-title" className="mt-1 text-xl font-extrabold">
          {isPrivacy ? 'Política de Privacidad de KINESIA' : 'Términos y Condiciones'}
        </h2>
      </div>

      <div className="max-h-[60dvh] space-y-3 overflow-y-auto px-6 py-5 text-sm leading-relaxed text-slate-600">
        {isPrivacy ? (
          <>
            <p>
              En KINESIA respetamos tu privacidad. El acceso a la cámara se utiliza únicamente
              cuando activas la práctica visual de señas en tu navegador.
            </p>
            <p>
              Los datos de perfil (nombre visible, foto opcional y código de estudiante) se emplean
              para personalizar tu experiencia de aprendizaje y permitir que un profesor o
              institución te vincule a una clase cuando tú compartes tu código.
            </p>
            <p>
              Puedes revisar el estado de tu consentimiento o solicitar la eliminación de tu cuenta
              y datos personales en cualquier momento desde la sección de perfil.
            </p>
          </>
        ) : (
          <>
            <p>
              KINESIA es una plataforma educativa diseñada para apoyar el aprendizaje de la Lengua
              de Señas Colombiana (LSC) de forma respetuosa e inclusiva.
            </p>
            <p>
              Tu código único de estudiante es personal; compártelo únicamente con profesores o
              instituciones autorizadas a las que desees vincularte.
            </p>
            <p>
              Puedes aprender de manera independiente o vinculada y salir de una clase cuando lo
              necesites según las opciones habilitadas en tu espacio.
            </p>
          </>
        )}
      </div>

      <div className="flex justify-end border-t border-slate-200 px-6 py-4">
        <button autoFocus className={SECONDARY_BUTTON_CLASS} onClick={onClose}>
          Cerrar
        </button>
      </div>
    </dialog>
  )
}
