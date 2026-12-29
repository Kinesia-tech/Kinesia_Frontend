import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '@/features/auth/application/state/authContext'
import { getRoleLabel } from '@/features/auth/domain/entities/user'

/**
 * Coordina la sesión y la accesibilidad de la navegación del estudiante.
 * Separarlo del layout permite leer el menú y la estructura visual sin mezclar sus efectos y acciones.
 */
export function useStudentLayout() {
  const { user, showWelcome, logout, dismissWelcome } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const mainRef = useRef<HTMLElement>(null)

  // Al cambiar de ruta, llevamos el scroll al inicio y enfocamos el área principal por accesibilidad
  useEffect(() => {
    window.scrollTo(0, 0)
    requestAnimationFrame(() => mainRef.current?.focus({ preventScroll: true }))
  }, [location.pathname])

  const displayName = user?.name ?? 'Alex Rivera'
  const isDemo = user?.isDemo ?? true
  const roleLabel = getRoleLabel(user?.role ?? 'student')

  function handleLogout() {
    const redirectPath = isDemo ? '/demo' : '/login'
    logout()
    navigate(redirectPath, { viewTransition: true })
  }

  function handleCloseWelcome() {
    dismissWelcome()
    requestAnimationFrame(() => mainRef.current?.focus())
  }

  return {
    user,
    showWelcome,
    mainRef,
    displayName,
    isDemo,
    roleLabel,
    handleLogout,
    handleCloseWelcome,
  }
}
