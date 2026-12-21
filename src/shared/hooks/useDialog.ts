import { useEffect, useRef } from 'react'

/** Abre un diálogo nativo cuando su componente se monta. */
export function useDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null)

  // El efecto se ejecuta después de montar el DOM; entonces la ref ya puede apuntar al diálogo.
  // [] indica que este efecto no necesita repetirse en cada renderizado del componente.
  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && typeof dialog.showModal === 'function' && !dialog.open) {
      dialog.showModal()
    }
  }, [])

  return dialogRef
}
