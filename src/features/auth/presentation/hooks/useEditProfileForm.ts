import { useAvatarUpload } from '@/features/auth/presentation/hooks/useAvatarUpload'
import { useDialog } from '@/shared/hooks/useDialog'
import { useState, type FormEvent } from 'react'

interface EditProfileFormOptions {
  currentName: string
  currentAvatarUrl?: string
  onSave: (payload: { name: string; avatarUrl?: string }) => void
}

function splitFullName(fullName: string): { firstName: string; lastName: string } {
  // Separamos el primer término como nombre y conservamos los demás juntos como apellido.
  // Es una regla sencilla de este formulario para presentar los datos ya guardados.
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length <= 1) {
    return { firstName: parts[0] ?? '', lastName: '' }
  }
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  }
}

/**
 * Mantiene los campos editables y valida el nombre antes de llamar a onSave.
 * El diálogo muestra los campos; este hook resuelve la lectura, los errores y el envío de sus datos.
 */
export function useEditProfileForm({
  currentName,
  currentAvatarUrl,
  onSave,
}: EditProfileFormOptions) {
  const dialogRef = useDialog()
  const { fileInputRef, avatarUrl, setAvatarUrl, handleAvatarFileChange } =
    useAvatarUpload(currentAvatarUrl)

  const initialNames = splitFullName(currentName)
  const [firstName, setFirstName] = useState(initialNames.firstName)
  const [lastName, setLastName] = useState(initialNames.lastName)
  const [error, setError] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // La validación también vive en el hook: no depende solo de los atributos HTML del input.
    const cleanFirst = firstName.trim()
    const cleanLast = lastName.trim()

    if (cleanFirst.length < 2) {
      setError('Escribe un nombre de al menos 2 caracteres.')
      return
    }
    if (cleanLast.length < 2) {
      setError('Escribe un apellido de al menos 2 caracteres.')
      return
    }

    onSave({
      name: `${cleanFirst} ${cleanLast}`,
      avatarUrl,
    })
  }

  function changeFirstName(value: string) {
    setFirstName(value)
    setError('')
  }

  function changeLastName(value: string) {
    setLastName(value)
    setError('')
  }

  return {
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
  }
}
