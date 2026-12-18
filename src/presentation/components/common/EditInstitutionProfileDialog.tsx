import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Icon } from '@/presentation/components/ui/Icon'
import {
  INPUT_CLASS,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from '@/presentation/components/ui/styles'

interface EditInstitutionProfileDialogProps {
  institutionName: string
  currentAvatarUrl?: string
  onSave: (avatarUrl?: string) => void
  onClose: () => void
}

/**
 * Ventana modal para editar el perfil de la Institución.
 * Permite actualizar el logo/foto institucional, pero mantiene el nombre del colegio bloqueado.
 */
export function EditInstitutionProfileDialog({
  institutionName,
  currentAvatarUrl,
  onSave,
  onClose,
}: EditInstitutionProfileDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(currentAvatarUrl)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && typeof dialog.showModal === 'function' && !dialog.open) {
      dialog.showModal()
    }
  }, [])

  function handleAvatarFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSave(avatarUrl)
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="edit-institution-dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="m-auto w-[min(92vw,560px)] rounded-2xl border border-slate-200 bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-slate-950/55"
    >
      <div className="border-b border-slate-200 px-6 py-5">
        <p className="text-xs font-extrabold tracking-wide text-kin">ACCIONES DE CUENTA</p>
        <h2 id="edit-institution-dialog-title" className="mt-1 text-xl font-extrabold">
          Editar perfil institucional
        </h2>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="space-y-4 px-6 py-5">
          {/* Logo o imagen de la institución */}
          <div className="flex flex-wrap items-center gap-4">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={`Logo de ${institutionName}`}
                className="size-16 rounded-full border-2 border-slate-200 object-cover shadow-sm"
              />
            ) : (
              <span className="grid size-16 place-items-center rounded-full border-2 border-slate-200 bg-[#def6f2] text-[#135b55] shadow-sm">
                <Icon name="community" size={26} />
              </span>
            )}

            <div className="flex flex-wrap gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarFileChange}
                className="sr-only"
                aria-label="Seleccionar logo de la institución"
              />
              <button
                type="button"
                className={SECONDARY_BUTTON_CLASS}
                onClick={() => fileInputRef.current?.click()}
              >
                Cambiar foto
              </button>
              {avatarUrl ? (
                <button
                  type="button"
                  className={SECONDARY_BUTTON_CLASS}
                  onClick={() => setAvatarUrl(undefined)}
                >
                  Quitar foto
                </button>
              ) : null}
            </div>
          </div>

          {/* Nombre del colegio bloqueado (solo lectura) */}
          <label className="grid gap-1.5 text-sm font-bold text-slate-800">
            <span className="inline-flex items-center gap-1.5">
              Nombre del colegio
              <span className="text-slate-500">
                <Icon name="lock" size={14} />
              </span>
            </span>
            <input
              className={`${INPUT_CLASS} cursor-not-allowed bg-slate-100 text-slate-500`}
              value={institutionName}
              readOnly
              disabled
              aria-describedby="institution-name-lock-note"
            />
            <span id="institution-name-lock-note" className="text-xs font-normal text-slate-600">
              El nombre del colegio no se puede editar desde este perfil. Solicita cambios al
              administrador global.
            </span>
          </label>
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 px-6 py-4">
          <button type="button" className={SECONDARY_BUTTON_CLASS} onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className={PRIMARY_BUTTON_CLASS}>
            Guardar cambios
          </button>
        </div>
      </form>
    </dialog>
  )
}
