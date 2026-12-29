import { useAvatarUpload } from '@/features/auth/presentation/hooks/useAvatarUpload'
import { useDialog } from '@/shared/hooks/useDialog'
import type { FormEvent } from 'react'

interface InstitutionProfileFormOptions {
  currentAvatarUrl?: string
  onSave: (avatarUrl?: string) => void
}

/**
 * Gestiona la foto institucional y entrega el resultado al callback onSave.
 * El nombre se presenta como solo lectura en el diálogo y no forma parte de los campos editables de este hook.
 */
export function useInstitutionProfileForm({
  currentAvatarUrl,
  onSave,
}: InstitutionProfileFormOptions) {
  const dialogRef = useDialog()
  const { fileInputRef, avatarUrl, setAvatarUrl, handleAvatarFileChange } =
    useAvatarUpload(currentAvatarUrl)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSave(avatarUrl)
  }

  return {
    dialogRef,
    fileInputRef,
    avatarUrl,
    setAvatarUrl,
    handleAvatarFileChange,
    handleSubmit,
  }
}
