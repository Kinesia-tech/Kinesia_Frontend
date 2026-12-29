import { useRef, useState, type ChangeEvent } from 'react'

/** Prepara la foto seleccionada para mostrarla antes de guardar el perfil. */
export function useAvatarUpload(currentAvatarUrl?: string) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [avatarUrl, setAvatarUrl] = useState(currentAvatarUrl)

  function handleAvatarFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    // FileReader convierte el archivo local en una URL de datos para mostrar la vista previa.
    // Leerlo aquí no lo sube a ningún servidor.
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  return { fileInputRef, avatarUrl, setAvatarUrl, handleAvatarFileChange }
}
