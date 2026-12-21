import { useEditProfileForm } from '@/features/auth/presentation/hooks/useEditProfileForm'
import { Icon } from '@/shared/ui/Icon'
import { INPUT_CLASS, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '@/shared/ui/styles'

interface EditProfileDialogProps {
  currentName: string
  currentAvatarUrl?: string
  onSave: (payload: { name: string; avatarUrl?: string }) => void
  onClose: () => void
}

/**
 * Ventana modal para editar foto, nombre y apellido del estudiante por separado.
 * Comparte el mismo estilo visual que los modales de Políticas y Términos.
 */
export function EditProfileDialog({
  currentName,
  currentAvatarUrl,
  onSave,
  onClose,
}: EditProfileDialogProps) {
  const {
    dialogRef,
    fileInputRef,
    firstName,
    changeFirstName,
    lastName,
    changeLastName,
    avatarUrl,
    setAvatarUrl,
    error,
    handleAvatarFileChange,
    handleSubmit,
  } = useEditProfileForm({ currentName, currentAvatarUrl, onSave })

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="edit-profile-dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="m-auto w-[min(92vw,560px)] rounded-2xl border border-slate-200 bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-slate-950/55"
    >
      <div className="border-b border-slate-200 px-6 py-5">
        <p className="text-xs font-extrabold tracking-wide text-kin">ACCIONES DE CUENTA</p>
        <h2 id="edit-profile-dialog-title" className="mt-1 text-xl font-extrabold">
          Editar perfil
        </h2>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="space-y-4 px-6 py-5">
          {/* Foto de perfil */}
          <div className="flex flex-wrap items-center gap-4">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="Vista previa de foto de perfil"
                className="size-16 rounded-full border-2 border-slate-200 object-cover shadow-sm"
              />
            ) : (
              <span className="grid size-16 place-items-center rounded-full border-2 border-slate-200 bg-[#def6f2] text-[#135b55] shadow-sm">
                <Icon name="user" size={26} />
              </span>
            )}

            <div className="flex flex-wrap gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarFileChange}
                className="sr-only"
                aria-label="Seleccionar foto de perfil"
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

          {/* Nombre y apellido en campos separados */}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-bold text-slate-800">
              Nombre
              <input
                className={INPUT_CLASS}
                name="firstName"
                value={firstName}
                onChange={(event) => changeFirstName(event.target.value)}
                minLength={2}
                maxLength={50}
                autoComplete="given-name"
                required
              />
            </label>

            <label className="grid gap-1.5 text-sm font-bold text-slate-800">
              Apellido
              <input
                className={INPUT_CLASS}
                name="lastName"
                value={lastName}
                onChange={(event) => changeLastName(event.target.value)}
                minLength={2}
                maxLength={50}
                autoComplete="family-name"
                required
              />
            </label>
          </div>

          {error ? (
            <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-bold text-red-800">
              {error}
            </p>
          ) : null}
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
