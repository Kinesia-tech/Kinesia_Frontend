import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '@/features/auth/application/state/authContext'
import type { IconName } from '@/shared/ui/types'
import { getRoleLabel, type WorkspaceRole } from '@/features/auth/domain/entities/user'

type StaffRole = Exclude<WorkspaceRole, 'student'>

interface StaffNavItem {
  to: string
  label: string
  icon: IconName
}

// Una tabla de configuración permite reutilizar el mismo layout cambiando únicamente sus enlaces.
const STAFF_NAV_BY_ROLE: Record<StaffRole, readonly StaffNavItem[]> = {
  teacher: [
    { to: '/teacher/courses', label: 'Mis Salas/Cursos', icon: 'graduation' },
    { to: '/teacher/progress', label: 'Progreso General', icon: 'target' },
    { to: '/teacher/students', label: 'Estudiantes', icon: 'community' },
    { to: '/teacher/profile', label: 'Mi perfil', icon: 'user' },
  ],
  institution: [
    { to: '/institution/overview', label: 'Resumen', icon: 'home' },
    { to: '/institution/teachers', label: 'Profesores', icon: 'community' },
    { to: '/institution/manage-teachers', label: 'Crear/Vincular Profesor', icon: 'graduation' },
    { to: '/institution/profile', label: 'Mi perfil', icon: 'user' },
  ],
  admin: [
    { to: '/admin/overview', label: 'Panel Global', icon: 'home' },
    { to: '/admin/institutions', label: 'Colegios e Instituciones', icon: 'community' },
    { to: '/admin/accounts', label: 'Cuentas y Estudiantes', icon: 'graduation' },
    { to: '/admin/profile', label: 'Mi perfil', icon: 'user' },
  ],
}

interface StaffLayoutProps {
  role: StaffRole
}

/**
 * Elige el menú según el rol y coordina cierre de sesión, bienvenida y enfoque del contenido.
 * Profesor, institución y administrador comparten el layout, pero reciben enlaces distintos.
 */
export function useStaffLayout({ role }: StaffLayoutProps) {
  const { user, showWelcome, logout, dismissWelcome } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const mainRef = useRef<HTMLElement>(null)

  // Al cambiar la URL enfocamos el contenido principal para facilitar la navegación con teclado.
  // Esperamos al siguiente frame para que la nueva vista tenga ocasión de actualizar su contenido.
  useEffect(() => {
    window.scrollTo(0, 0)
    requestAnimationFrame(() => mainRef.current?.focus({ preventScroll: true }))
  }, [location.pathname])

  const roleLabel = getRoleLabel(role)
  const navItems = STAFF_NAV_BY_ROLE[role]
  const isDemo = user?.isDemo ?? true

  function handleLogout() {
    logout()
    navigate(isDemo ? '/demo' : '/login', { viewTransition: true })
  }

  function handleCloseWelcome() {
    dismissWelcome()
    requestAnimationFrame(() => mainRef.current?.focus())
  }

  return {
    showWelcome,
    mainRef,
    roleLabel,
    navItems,
    handleLogout,
    handleCloseWelcome,
  }
}
