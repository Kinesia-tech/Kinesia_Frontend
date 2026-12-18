import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { useAuth } from '@/application/state/authContext'
import type { IconName } from '@/domain/entities/course'
import { getRoleLabel, type WorkspaceRole } from '@/domain/entities/user'
import { WelcomeDialog } from '@/presentation/components/common/WelcomeDialog'
import { BrandLogo } from '@/presentation/components/ui/BrandLogo'
import { Icon } from '@/presentation/components/ui/Icon'
import { Pill } from '@/presentation/components/ui/Pill'
import { PAGE_WRAP_CLASS, SECONDARY_BUTTON_CLASS } from '@/presentation/components/ui/styles'

type StaffRole = Exclude<WorkspaceRole, 'student'>

interface StaffNavItem {
  to: string
  label: string
  icon: IconName
}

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
 * Shell lateral compartido para los roles de gestión: Profesor, Institución y Administrador global.
 */
export function StaffLayout({ role }: StaffLayoutProps) {
  const { user, showWelcome, logout, dismissWelcome } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const mainRef = useRef<HTMLElement>(null)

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

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <a className="skip-link" href="#main-content">
        Saltar al contenido
      </a>

      <aside className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-b-0 lg:border-r lg:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <BrandLogo />
          <Pill>{roleLabel}</Pill>
          <button className={`${SECONDARY_BUTTON_CLASS} lg:hidden`} onClick={handleLogout}>
            Cerrar sesión
          </button>
        </div>

        <nav aria-label={`Navegación de ${roleLabel}`} className="mt-4 flex flex-wrap gap-1 lg:mt-8 lg:grid">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              viewTransition
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-2.5 rounded-full px-4 text-left text-sm font-bold transition ${
                  isActive
                    ? 'bg-kin text-white shadow-[0_6px_18px_#0f4c8133]'
                    : 'text-slate-700 hover:bg-slate-100'
                }`
              }
            >
              <Icon name={item.icon} size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button className={`${SECONDARY_BUTTON_CLASS} mt-auto hidden lg:inline-flex`} onClick={handleLogout}>
          Cerrar sesión
        </button>
      </aside>

      <main
        id="main-content"
        ref={mainRef}
        tabIndex={-1}
        className={`${PAGE_WRAP_CLASS} min-w-0 py-8 outline-none lg:py-10`}
      >
        <Outlet />
      </main>

      {showWelcome ? <WelcomeDialog roleLabel={roleLabel} onClose={handleCloseWelcome} /> : null}
    </div>
  )
}
